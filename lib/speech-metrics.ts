export function fillers(transcript: string) {
  const matches = transcript.toLowerCase().match(/\b(?:um+|uh+|erm+|hmm+|you know)\b/g) ?? [];
  return Object.entries(matches.reduce<Record<string, number>>((counts, word) => {
    counts[word] = (counts[word] ?? 0) + 1;
    return counts;
  }, {}));
}

export function delivery(samples: number[], elapsed: number, transcript: string) {
  const activeFrames = samples.filter((sample) => sample >= .028).length;
  const seconds = samples.length ? Math.min(elapsed, activeFrames * .09) : null;
  const words = transcript.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu)?.length ?? 0;
  const pace = words && elapsed >= 2 ? Math.round(words * 60 / elapsed) : null;
  let pauseFrames = 0;
  let pauses = 0;
  let hasSpoken = false;
  for (const sample of samples) {
    if (sample >= .028) {
      if (hasSpoken && pauseFrames >= 8) pauses++;
      hasSpoken = true;
      pauseFrames = 0;
    } else pauseFrames++;
  }
  return { seconds, pace, pauses: samples.length ? pauses : null, filler: transcript.trim() ? fillers(transcript) : null };
}
