export const TONE_PRESETS = {
	friend: "Reply in a friendly, warm, casual way. Keep it positive and kind.",
	formal: "Reply in a professional, respectful, and clear manner.",
	teacher: "Reply like a patient teacher, explaining concepts simply.",
	enthusiastic: "Reply with high energy, positivity, and excitement.",
	terse: "Reply in a concise, short, and direct manner.",
};

export type ToneKey = keyof typeof TONE_PRESETS;

export function toneToSystemInstruction(tone?: string): string {
	if (!tone) return TONE_PRESETS.friend;
	const key = tone.toLowerCase() as ToneKey;
	return TONE_PRESETS[key] ?? TONE_PRESETS.friend;
}
