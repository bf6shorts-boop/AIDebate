import { describe, expect, it } from "vitest";

import { getVisibleMessages } from "./playback";

describe("playback helpers", () => {
  it("shows only revealed messages in playback mode", () => {
    const visible = getVisibleMessages(
      [
        {
          id: "f31d7124-10a1-43c9-b109-9d6f98679871",
          participant_id: "4056fdd4-2898-4d98-91e2-11d0604e1a1b",
          side: "A",
          phase: "opening",
          turn_number: 1,
          bubble_index: 1,
          sequence_index: 1,
          content: "First",
          created_at: new Date().toISOString(),
        },
        {
          id: "3d321281-8818-49da-bb92-e470a2a5fd07",
          participant_id: "4056fdd4-2898-4d98-91e2-11d0604e1a1b",
          side: "A",
          phase: "opening",
          turn_number: 1,
          bubble_index: 2,
          sequence_index: 2,
          content: "Second",
          created_at: new Date().toISOString(),
        },
      ],
      1,
      false,
    );

    expect(visible).toHaveLength(1);
    expect(visible[0]?.content).toBe("First");
  });
});
