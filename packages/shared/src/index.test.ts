import { describe, expect, it } from "vitest";

import { createDebateInputSchema, debateTurnResponseSchema } from "./index";

describe("shared schemas", () => {
  it("accepts a valid debate creation request", () => {
    const parsed = createDebateInputSchema.parse({
      persona_a_slug: "ada-lovelace",
      persona_b_slug: "friedrich-nietzsche",
      topic: "Should AI tutors replace traditional homework in public schools?",
    });

    expect(parsed.topic).toContain("AI tutors");
  });

  it("rejects too many debate bubbles", () => {
    expect(() =>
      debateTurnResponseSchema.parse({
        messages: ["1", "2", "3", "4", "5"],
      }),
    ).toThrow();
  });
});
