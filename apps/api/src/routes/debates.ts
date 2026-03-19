import { createDebateInputSchema } from "@debate/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";

import {
  createDebate,
  getDebateDetail,
  listRecentDebates,
} from "../modules/debates/service";

const paramsSchema = z.object({
  id: z.string().uuid(),
});

export async function debatesRoutes(app: FastifyInstance) {
  app.get("/debates/recent", async () => {
    return {
      debates: await listRecentDebates(),
    };
  });

  app.get("/debates/:id", async (request, reply) => {
    const params = paramsSchema.parse(request.params);
    const debate = await getDebateDetail(params.id);

    if (!debate) {
      return reply.code(404).send({
        message: "Debate not found.",
      });
    }

    return {
      debate,
    };
  });

  app.post("/debates", async (request, reply) => {
    try {
      const body = createDebateInputSchema.parse(request.body);
      const debate = await createDebate(body);

      return reply.code(202).send({ debate });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid request.";

      return reply.code(400).send({
        message,
      });
    }
  });
}
