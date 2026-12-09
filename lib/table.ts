export function participantNames(input: string) {
  return [...new Set(input.split(/[,\n]/).map((name) => name.trim()).filter(Boolean))].slice(0, 16);
}
export function nextParticipant(current: number, count: number) {
  return count > 0 ? (current + 1) % count : 0;
}
