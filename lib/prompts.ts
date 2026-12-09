export const topics = {
  Reflection: ["Describe one small decision that changed your week.", "What do you wish you had learned earlier?", "Explain a mistake that taught you something useful."],
  Campus: ["How would you make the first week of college less intimidating?", "Pitch a new campus tradition in one minute.", "What skill should everyone learn outside the classroom?"],
  Innovation: ["Invent a way to make a commute more useful.", "Describe a future worth building.", "What ordinary object would you redesign and why?"],
  Community: ["How can a community welcome someone new?", "When has listening changed your mind?", "What would you do with one extra hour of everyone’s time?"],
};
export type TopicCategory = keyof typeof topics;
export function randomDifferent(choices: readonly string[], current: string) {
  const candidates = choices.filter((choice) => current !== choice);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? choices[0] ?? "";
}
