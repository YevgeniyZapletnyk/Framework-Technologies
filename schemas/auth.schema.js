const authBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['email', 'password'],
  properties: {
    email: {
      type: 'string',
      format: 'email',
      minLength: 5,
      maxLength: 255,
    },
    password: {
      type: 'string',
      minLength: 8,
      maxLength: 255,
    },
  },
};

const authUserSchema = {
  $id: 'AuthUser',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'email'],
  properties: {
    id: { type: 'integer' },
    email: { type: 'string', format: 'email' },
  },
};

const authSuccessResponseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['message', 'user'],
  properties: {
    message: { type: 'string' },
    user: { $ref: 'AuthUser#' },
  },
};

export { authBodySchema, authUserSchema, authSuccessResponseSchema };
