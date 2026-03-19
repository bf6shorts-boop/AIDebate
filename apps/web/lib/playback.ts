import type { DebateDetail, DebateMessage, DebateParticipant } from "@debate/shared";

export function getVisibleMessages(
  messages: DebateMessage[],
  revealedCount: number,
  showTranscript: boolean,
) {
  return showTranscript ? messages : messages.slice(0, revealedCount);
}

export function getParticipantMap(participants: DebateParticipant[]) {
  return new Map(participants.map((participant) => [participant.id, participant]));
}

export function hasFinishedPlayback(debate: DebateDetail, revealedCount: number) {
  return debate.status === "completed" && revealedCount >= debate.messages.length;
}
