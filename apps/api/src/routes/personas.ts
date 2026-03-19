import type { FastifyInstance } from "fastify";

import { listActivePersonas } from "../modules/personas/service";

export async function personasRoutes(app: FastifyInstance) {
  app.get("/personas", async () => {
    return {
      personas: await listActivePersonas(),
    };
  });
}
