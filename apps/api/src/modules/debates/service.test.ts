import { describe, expect, it } from "vitest";

import { createDebateInputSchema } from "@debate/shared";

describe("debate service contracts", () => {
  it("rejects topics that are too short", () => {
    expect(() =>
      createDebateInputSchema.parse({
        persona_a_slug: "ada-lovelace",
        persona_b_slug: "carl-sagan",
        topic: "Too short",
      }),
    ).toThrow();
  });
});
