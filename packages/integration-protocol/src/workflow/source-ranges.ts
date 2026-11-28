import type { CaptureGap } from "./generated/recording-manifest.js";
// Shared data invariant for manifests and the authoring source-facts view.
export const validSourceGapRanges = (
  gaps: readonly CaptureGap[],
  finalSequence: number,
): boolean => {
  const ids = new Set<string>();
  const ranges = new Map<string, { from: number; to: number }[]>();
  return gaps.every((gap) => {
    if (
      ids.has(gap.id) ||
      gap.fromSequence > gap.toSequence ||
      gap.toSequence > finalSequence
    )
      return false;
    ids.add(gap.id);
    const previous = ranges.get(gap.code) ?? [];
    if (
      previous.some(
        (range) => gap.fromSequence <= range.to && gap.toSequence >= range.from,
      )
    )
      return false;
    previous.push({ from: gap.fromSequence, to: gap.toSequence });
    ranges.set(gap.code, previous);
    return true;
  });
};
