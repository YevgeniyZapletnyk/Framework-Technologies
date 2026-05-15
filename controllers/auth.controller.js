import authService from '#services/auth.service';
import { ERROR_MESSAGES } from '#constants/index';

async function register(request, reply) {
  const user = await authService.registerUser(request.body);

  return reply.status(201).send({
    message: 'Registered',
    user,
  });
}

async function login(request, reply) {
  const user = await authService.loginUser(request.body);

  await request.session.regenerate();
  request.session.user = user;
  await request.session.save();

  return reply.send({
    message: 'Logged in',
    user,
  });
}

async function logout(request, reply) {
  await request.session.destroy();
  return reply.status(204).send();
}

async function requireSession(request, reply) {
  if (request.session?.user) {
    return;
  }

  return reply.status(401).send({
    error: ERROR_MESSAGES.UNAUTHORIZED,
  });
}

export default {
  register,
  login,
  logout,
  requireSession,
};
