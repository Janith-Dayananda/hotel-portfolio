const emojiSequence = /^\p{Extended_Pictographic}(?:\uFE0F)?(?:\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?(?:\p{Emoji_Modifier})?)*$/u;
const flagSequence = /^\p{Regional_Indicator}{2}$/u;
const keycapSequence = /^[#*0-9]\uFE0F?\u20E3$/u;

/** True when a string is made entirely of Unicode emoji grapheme clusters. */
export function isValidEmoji(value) {
  const input = typeof value === "string" ? value.trim() : "";
  if (!input || typeof Intl.Segmenter !== "function") return false;

  const segments = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(input)]
    .map(({ segment }) => segment);
  return segments.length > 0 && segments.every((segment) =>
    emojiSequence.test(segment) || flagSequence.test(segment) || keycapSequence.test(segment),
  );
}

/** Return configured emoji text when valid, otherwise allow the caller's icon fallback. */
export function configuredEmojiOrNull(value) {
  return isValidEmoji(value) ? value.trim() : null;
}
