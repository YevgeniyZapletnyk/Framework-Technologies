import { ERROR_MESSAGES } from '#constants/index';

function errorHandler(error, request, reply) {
  const context = {
    requestId: request.id,
    method: request.method,
    url: request.url,
    params: request.params,
    query: request.query,
  };

  if (error.code === 'FST_ERR_CTP_INVALID_JSON_BODY') {
    request.log.warn({ err: error, ...context }, 'Invalid JSON body');
    return reply.badRequest(ERROR_MESSAGES.INVALID_JSON);
  }

  if (error.validation) {
    request.log.warn({ err: error, ...context }, 'Validation error');
    return reply.status(400).send({
      error: ERROR_MESSAGES.VALIDATION_FAILED,
      details: error.validation,
    });
  }

  if (error.code?.startsWith('FST_JWT_')) {
    request.log.warn({ err: error, ...context }, 'JWT authentication error');
    return reply.status(401).send({
      error: ERROR_MESSAGES.UNAUTHORIZED,
    });
  }

  if (error.statusCode && error.statusCode < 500) {
    request.log.warn({ err: error, ...context }, 'Handled client error');
    return reply.status(error.statusCode).send({
      error: error.message,
    });
  }

  request.log.error({ err: error, ...context }, 'Unhandled server error');
  return reply.internalServerError(ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
}

export default errorHandler;
