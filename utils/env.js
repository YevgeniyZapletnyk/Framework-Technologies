import { readFileSync } from 'node:fs';
import envSchema from '#schemas/env.schema';

function parseDotenvFile(fileName = '.env') {
  try {
    const envFile = new URL(`../${fileName}`, import.meta.url);
    const content = readFileSync(envFile, 'utf8');

    return content.split(/\r?\n/).reduce((accumulator, line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith('#')) {
        return accumulator;
      }

      const separatorIndex = trimmedLine.indexOf('=');

      if (separatorIndex === -1) {
        return accumulator;
      }

      const key = trimmedLine.slice(0, separatorIndex).trim();
      const value = trimmedLine.slice(separatorIndex + 1).trim();

      accumulator[key] = value;
      return accumulator;
    }, {});
  } catch {
    return {};
  }
}

function applyValueType(key, value, propertySchema) {
  if (propertySchema.type === 'integer') {
    const parsedValue = Number.parseInt(value, 10);

    if (Number.isNaN(parsedValue)) {
      throw new Error(`Environment variable ${key} must be an integer`);
    }

    return parsedValue;
  }

  if (propertySchema.type === 'string') {
    return String(value);
  }

  return value;
}

function validateEnv(rawEnv, schema = envSchema) {
  const validatedEnv = {};

  for (const requiredKey of schema.required) {
    const schemaEntry = schema.properties[requiredKey];
    const rawValue = rawEnv[requiredKey] ?? schemaEntry.default;

    if (rawValue === undefined || rawValue === null || rawValue === '') {
      throw new Error(`Missing environment variable: ${requiredKey}`);
    }

    const typedValue = applyValueType(requiredKey, rawValue, schemaEntry);

    if (schemaEntry.enum && !schemaEntry.enum.includes(typedValue)) {
      throw new Error(
        `Environment variable ${requiredKey} must be one of: ${schemaEntry.enum.join(', ')}`,
      );
    }

    if (
      schemaEntry.minLength &&
      String(typedValue).length < schemaEntry.minLength
    ) {
      throw new Error(
        `Environment variable ${requiredKey} must contain at least ${schemaEntry.minLength} characters`,
      );
    }

    validatedEnv[requiredKey] = typedValue;
  }

  return validatedEnv;
}

function loadEnvConfig(schema = envSchema, runtimeEnv = {}) {
  const dotenvFile =
    runtimeEnv.NODE_ENV === 'test' || process.env.NODE_ENV === 'test'
      ? '.env.test'
      : '.env';

  return validateEnv(
    {
      ...parseDotenvFile(dotenvFile),
      ...runtimeEnv,
    },
    schema,
  );
}

export { parseDotenvFile, validateEnv, loadEnvConfig };
