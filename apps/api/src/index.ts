import { env } from "./config/env";
import { buildApp } from "./server/app";

const app = buildApp();

try {
  await app.listen({
    host: env.API_HOST,
    port: env.API_PORT,
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
