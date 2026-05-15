import argon2 from 'argon2';
import { ERROR_MESSAGES } from '#constants/index';

let service;

function getService() {
  if (!service) {
    throw new Error('Auth service has not been initialized');
  }

  return service;
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function createAuthService({ userRepository }) {
  async function registerUser({ email, password }) {
    const normalizedEmail = normalizeEmail(email);
    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      const error = new Error(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await argon2.hash(password);

    return userRepository.createUser({
      email: normalizedEmail,
      password: passwordHash,
    });
  }

  async function loginUser({ email, password }) {
    const normalizedEmail = normalizeEmail(email);
    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (!existingUser) {
      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    const isValidPassword = await argon2.verify(
      existingUser.password,
      password,
    );

    if (!isValidPassword) {
      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    return {
      id: existingUser.id,
      email: existingUser.email,
    };
  }

  return {
    registerUser,
    loginUser,
  };
}

function setAuthService(nextService) {
  service = nextService;
}

export default {
  registerUser(data) {
    return getService().registerUser(data);
  },
  loginUser(data) {
    return getService().loginUser(data);
  },
};

export { createAuthService, setAuthService };
