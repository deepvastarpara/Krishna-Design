import "dotenv/config";

/**
 * Safely retrieves an environment variable.
 * Throws an error if the variable is required but not set.
 */
export const getEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;

  if (value === undefined || value === "") {
    throw new Error(
      `❌ Missing required environment variable: "${key}". Please check your .env file.`
    );
  }

  return value;
};
