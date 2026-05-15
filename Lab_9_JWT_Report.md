# Лабораторна робота 9. JWT автентифікація

У цій лабораторній роботі я додав JWT автентифікацію до вже готового застосунку з Redis. Основна бізнес-логіка для роботи з `items` не змінювалась. Я окремо додав шар автентифікації, підключив зберігання refresh token у Redis і захистив тільки ті ендпоінти, які змінюють дані.

## Що я зробив

Спочатку я встановив залежності `@fastify/jwt`, `@fastify/cookie` та `argon2`. Далі додав `JWT_SECRET` у `.env`, `.env.example` і в схему змінних середовища для `@fastify/env`.

Після цього я підключив новий auth plugin. У ньому я зареєстрував cookie-парсер, JWT-плагін і два декоратори для перевірки токенів:

- `fastify.authenticate` для access token з заголовка `Authorization: Bearer <token>`
- `fastify.authenticateRefresh` для refresh token з `httpOnly` cookie

Окремо я додав `trusted` callback для `@fastify/jwt`. Через нього access token автоматично перевіряється на наявність у blacklist, який лежить у Redis.

## Як працюють access і refresh токени

Я використав схему з двома токенами:

- access token живе 15 хвилин
- refresh token живе 7 днів

Access token повертається в body відповіді після входу. Його клієнт передає в заголовку `Authorization`.

Refresh token я передаю через `httpOnly` cookie `refreshToken`. Такий варіант зручний тим, що токен не доступний з JavaScript у браузері, і це зменшує ризик витоку через клієнтський код.

У Redis я зберігаю refresh token за ключем користувача. Під час запиту на `/auth/refresh` застосунок бере refresh token з cookie, перевіряє його підпис і звіряє значення з тим, що лежить у Redis. Якщо токен не збігається, новий access token не видається.

## Dependency Injection

Я не переносив логіку в Fastify-сервіси напряму. Сервіси працюють через DI. Це означає, що я передаю залежності під час створення сервісу:

- репозиторій користувачів
- Redis-сховище для токенів
- функції підпису access token і refresh token

Через це auth-сервіс не імпортує Fastify і не прив’язаний до HTTP-шару.

Приклад створення auth-сервісу:

```js
const authService = createAuthService({
  userRepository,
  tokenStore: redisCache,
  signAccessToken(user) {
    return fastify.jwt.sign(
      {
        sub: String(user.id),
        email: user.email,
        type: 'access',
        jti: randomUUID(),
      },
      { expiresIn: REDIS_TTL_SECONDS.accessToken },
    );
  },
  signRefreshToken(user) {
    return fastify.jwt.sign(
      {
        sub: String(user.id),
        email: user.email,
        type: 'refresh',
      },
      { expiresIn: REDIS_TTL_SECONDS.refreshToken },
    );
  },
});
```

## Реєстрація користувача

Для реєстрації я зробив ендпоінт `POST /auth/register`. У нього є валідація через JSON Schema. Перед створенням користувача я перевіряю, чи не зайнятий `email`.

Пароль у відкритому вигляді в базу не записується. Я використовую `argon2.hash()`, після чого вже зберігаю хеш.

Скорочений приклад:

```js
async function register({ email, password }) {
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    return null;
  }

  const passwordHash = await argon2.hash(password);
  const createdUser = await userRepository.create({
    email,
    password: passwordHash,
  });

  return sanitizeUser(createdUser);
}
```

У відповідях поле `password` не повертається. Я віддаю тільки `id` та `email`.

## Вхід у систему

Для входу я додав `POST /auth/login`. Тут теж є валідація через JSON Schema.

Логіка така:

1. Я шукаю користувача за `email`
2. Перевіряю пароль через `argon2.verify()`
3. Генерую access token
4. Генерую refresh token
5. Зберігаю refresh token у Redis
6. Повертаю access token у body
7. Встановлюю refresh token у `httpOnly` cookie

Фрагмент перевірки пароля:

```js
const isValidPassword = await argon2.verify(user.password, password);

if (!isValidPassword) {
  return null;
}
```

## Оновлення access token

Для цього я реалізував `POST /auth/refresh`.

Цей маршрут працює через `onRequest` хук з `fastify.authenticateRefresh`. Усередині викликається `request.jwtVerify({ onlyCookie: true })`, тому токен береться саме з cookie.

Після перевірки підпису я звіряю refresh token з тим, що лежить у Redis. Якщо все добре, повертаю новий access token.

Скорочена логіка:

```js
async function refresh({ refreshToken, payload }) {
  const storedRefreshToken = await tokenStore.getRefreshToken(payload.sub);

  if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
    return null;
  }

  const user = await userRepository.findById(Number(payload.sub));

  return {
    accessToken: await signAccessToken(sanitizeUser(user)),
  };
}
```

## Logout і blacklist

Для виходу я зробив `POST /auth/logout`.

На цьому маршруті я:

- беру access token з заголовка `Authorization`
- через `request.jwtVerify()` перевіряю підпис і blacklist
- додаю поточний access token у blacklist в Redis
- ставлю TTL blacklist-ключа рівно до закінчення access token
- видаляю refresh token з Redis
- очищаю cookie `refreshToken`

Ідея тут проста: якщо користувач вийшов, старий access token більше не повинен проходити перевірку, навіть якщо його TTL ще не закінчився.

Приклад обчислення TTL для blacklist:

```js
const ttlSeconds = Math.max(
  accessTokenPayload.exp - Math.floor(Date.now() / 1000),
  1,
);

await tokenStore.blacklistAccessToken(accessTokenPayload.jti, ttlSeconds);
```

## trusted callback для blacklist

Я використав `trusted` callback під час реєстрації `@fastify/jwt`. Він викликається після перевірки підпису токена. Саме тут я перевіряю, чи не потрапив access token у blacklist.

Якщо токен чорний список містить, callback повертає `false`, і Fastify відхиляє запит.

Приклад:

```js
trusted: async (_request, decodedToken) => {
  if (decodedToken?.type === 'access') {
    const isBlacklisted = await fastify.redisCache.isAccessTokenBlacklisted(
      decodedToken.jti,
    );

    return isBlacklisted ? false : decodedToken;
  }

  if (decodedToken?.type === 'refresh') {
    return decodedToken;
  }

  return false;
},
```

## Захист ендпоінтів items

GET ендпоінти я залишив публічними, як і було в завданні.

Через `onRequest` хук я захистив маршрути, які змінюють дані:

- `POST /items`
- `POST /items/import`
- `POST /items/:id/image`
- `PATCH /items/:id`
- `DELETE /items/:id`

Той самий route plugin використовується і під префіксом `/api/v1`, тому захист автоматично працює і для `/api/v1/items`.

Фрагмент:

```js
const protectedRoute = {
  onRequest: [fastify.authenticate],
};
```

## Swagger

Я оновив `/docs` і `/docs/json`.

У Swagger я додав:

- auth ендпоінти
- опис bearer-схеми
- підказку для заголовка `Authorization: Bearer <token>`
- позначення захищених маршрутів для мутацій `items`

Через це в документації видно, де токен обов’язковий, а де ні.

## Приклади схем валідації

Для auth ендпоінтів я додав JSON Schema для тіла запиту та відповідей.

Приклад схеми для credentials:

```js
const authCredentialsBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['email', 'password'],
  properties: {
    email: { type: 'string', format: 'email' },
    password: { type: 'string', minLength: 6 },
  },
};
```

Це дає просту валідацію ще до входу в бізнес-логіку.

## Що важливо по безпеці

Тут у мене є кілька основних моментів:

- пароль зберігається тільки як хеш
- `password` не повертається у відповідях
- refresh token лежить у Redis і не зберігається у body
- refresh token передається через `httpOnly` cookie
- access token має короткий TTL
- logout реально відключає access token через blacklist

## Перевірка API

Кодову частину я перевірив так:

- змінив файли, пов’язані з JWT
- прогнав ESLint тільки по змінених файлах
- перевірив старт застосунку поза sandbox

Під час запуску з’ясувалось, що локальний MySQL у середовищі недоступний на `127.0.0.1:3306`, тому повний `app.inject()` smoke test виконати не вдалося саме через інфраструктуру, а не через код JWT-шару.

Через це для повної ручної перевірки потрібно підняти MySQL і Redis, а далі пройти такий сценарій:

1. `POST /auth/register`
2. `POST /auth/login`
3. `POST /auth/refresh`
4. `POST /api/v1/items` з `Authorization: Bearer <token>`
5. `POST /auth/logout`
6. Повторний захищений запит зі старим access token, який вже має бути відхилений

## Місця для скріншотів

[Скріншот 1]
Тут треба показати успішний `POST /auth/register` у Swagger або Postman. На зображенні має бути видно статус `201` і тіло відповіді без поля `password`.

[Скріншот 2]
Тут треба показати успішний `POST /auth/login`. На зображенні має бути видно access token у body відповіді і встановлений `refreshToken` у cookie.

[Скріншот 3]
Тут треба показати значення в Redis після входу. На зображенні має бути видно ключ refresh token для користувача.

[Скріншот 4]
Тут треба показати успішний `POST /auth/refresh`. На зображенні має бути видно новий access token у відповіді.

[Скріншот 5]
Тут треба показати захищений запит, наприклад `POST /api/v1/items` з заголовком `Authorization: Bearer <token>`. На зображенні має бути видно, що запит проходить тільки з валідним access token.

[Скріншот 6]
Тут треба показати `POST /auth/logout`. На зображенні має бути видно статус `204`.

[Скріншот 7]
Тут треба показати Redis після logout. На зображенні має бути видно, що refresh token видалено, а access token додано до blacklist.

[Скріншот 8]
Тут треба показати повторний захищений запит зі старим access token після logout. На зображенні має бути видно, що доступ вже заборонений.

[Скріншот 9]
Тут треба показати Swagger `/docs`. На зображенні має бути видно auth ендпоінти і опис заголовка `Authorization: Bearer <token>`.

## Висновок

У цій роботі я додав JWT автентифікацію з access і refresh токенами без зміни основної бізнес-логіки. Access token використовується для доступу до захищених маршрутів, а refresh token дає можливість отримати новий access token без повторного входу. Redis у мене виконує дві ролі: зберігає refresh token і тримає blacklist для access token після logout.
