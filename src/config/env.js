import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const production = process.env.NODE_ENV === "production";
const test = process.env.NODE_ENV === "test";
const development = !production && !test;

dotenv.config({
  path: path.join(
    __dirname,
    "../../",
    production
      ? ".env"
      : test
        ? ".env.test"
        : ".env.development"
  ),
});

function get(key, defaultValue) {
  const value = process.env[key];

  if (value !== undefined && value.trim() !== "") {
    return value;
  }

  if (defaultValue !== undefined) {
    return defaultValue;
  }

  throw new Error(`Missing required environment variable: ${key}`);
}

export default {
  production,
  test,
  development,
  get,
};
