const userResponseSchema = {
  $id: 'AuthUser',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'email'],
  properties: {
    id: { type: 'integer' },
    email: { type: 'string', format: 'email' },
  },
};

const authCredentialsBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['email', 'password'],
  properties: {
    email: { type: 'string', format: 'email' },
    password: { type: 'string', minLength: 6 },
  },
};

const registerResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'user'],
  properties: {
    message: { type: 'string' },
    user: { $ref: 'AuthUser#' },
  },
};

const loginResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'accessToken', 'user'],
  properties: {
    message: { type: 'string' },
    accessToken: { type: 'string' },
    user: { $ref: 'AuthUser#' },
  },
};

const refreshResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'accessToken'],
  properties: {
    message: { type: 'string' },
    accessToken: { type: 'string' },
  },
};

export {
  userResponseSchema,
  authCredentialsBodySchema,
  registerResponseSchema,
  loginResponseSchema,
  refreshResponseSchema,
};
