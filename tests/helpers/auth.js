async function registerAndLogin(app, email = 'user@example.com') {
  const password = 'password123';

  await app.inject({
    method: 'POST',
    url: '/auth/register',
    payload: { email, password },
  });

  const loginResponse = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email, password },
  });

  return {
    accessToken: loginResponse.json().accessToken,
    cookie: loginResponse.headers['set-cookie'],
    user: loginResponse.json().user,
  };
}

export { registerAndLogin };
