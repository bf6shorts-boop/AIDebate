import cors from "@fastify/cors";
import Fastify from "fastify";

import { env } from "../config/env";
import { debatesRoutes } from "../routes/debates";
import { personasRoutes } from "../routes/personas";

export function buildApp() {
  const app = Fastify({
    logger: true,
  });

  app.register(cors, {
    origin: [env.WEB_BASE_URL],
  });

  app.get("/health", async () => ({
    ok: true,
  }));

  app.register(personasRoutes, { prefix: "/api" });
  app.register(debatesRoutes, { prefix: "/api" });

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);

    reply.status(500).send({
      message: "Internal server error.",
    });
  });

  return app;
}
