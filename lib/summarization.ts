import { openai } from "./openai";

export interface SummarizationOptions {
	maxMessages: number;
	maxTokens: number;
}

const DEFAULT_OPTIONS: SummarizationOptions = {
	maxMessages: 20, // Summarize when conversation has more than 20 messages
	maxTokens: 2000, // Keep context under 2000 tokens
};

export async function shouldSummarize(
	messageCount: number,
	options: SummarizationOptions = DEFAULT_OPTIONS,
): Promise<boolean> {
	return messageCount > options.maxMessages;
}

export async function summarizeConversation(
	messages: Array<{ content: string; role: string; model?: string }>,
	_options: SummarizationOptions = DEFAULT_OPTIONS,
): Promise<string> {
	try {
		// Prepare messages for summarization
		const conversationText = messages
			.map((msg) => `${msg.role}: ${msg.content}`)
			.join("\n\n");

		const summaryPrompt = `Please provide a concise summary of the following conversation. Focus on:
1. The main topics discussed
2. Key decisions or conclusions reached
3. Important context that should be remembered for future interactions

Keep the summary under 300 words and maintain the essential context for continuity.

Conversation:
${conversationText}

Summary:`;

		const response = await openai.chat.completions.create({
			model: "llama-3.3-70b-instruct",
			messages: [
				{
					role: "system",
					content:
						"You are a helpful assistant that creates concise, informative summaries of conversations while preserving important context for future interactions.",
				},
				{
					role: "user",
					content: summaryPrompt,
				},
			],
			max_tokens: 500,
			temperature: 0.3,
		});

		return response.choices[0]?.message?.content || "Summary unavailable";
	} catch (error) {
		console.error("Error creating summary:", error);
		return "Summary generation failed";
	}
}

export async function getContextForNewMessage(
	_conversationId: string,
	recentMessages: Array<{ content: string; role: string; model?: string }>,
	summaries: Array<{ content: string; createdAt: Date }>,
): Promise<Array<{ content: string; role: string }>> {
	const contextMessages: Array<{ content: string; role: string }> = [];

	// Add summaries as system context
	if (summaries.length > 0) {
		const summaryText = summaries.map((s) => s.content).join("\n\n");

		contextMessages.push({
			role: "system",
			content: `Previous conversation context:\n${summaryText}`,
		});
	}

	// Add recent messages (last 10 messages)
	const recentContext = recentMessages.slice(-10);
	contextMessages.push(
		...recentContext.map((msg) => ({
			role: msg.role,
			content: msg.content,
		})),
	);

	return contextMessages;
}
