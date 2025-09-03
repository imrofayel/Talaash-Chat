"use client";

import { useEffect, useRef } from "react";
import { useChatStore } from "@/store/chat";

export function AutoSummarizer() {
	const { currentConversationId, messages, setMessages } = useChatStore();
	const lastSummarizedCount = useRef(0);

	useEffect(() => {
		const checkAndSummarize = async () => {
			if (!currentConversationId || messages.length < 20) {
				return;
			}

			// Only summarize if we haven't already summarized this conversation
			// and we have more than 20 messages
			if (messages.length <= lastSummarizedCount.current) {
				return;
			}

			try {
				const response = await fetch("/api/summarize", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ conversationId: currentConversationId }),
				});

				if (response.ok) {
					const data = await response.json();
					if (data.needsSummarization) {
						lastSummarizedCount.current = messages.length;

						// Reload the conversation to get updated messages
						const conversationResponse = await fetch(
							`/api/conversations/${currentConversationId}`,
						);
						if (conversationResponse.ok) {
							const conversationData = await conversationResponse.json();
							const updatedMessages =
								conversationData.conversation.messages.map(
									(msg: {
										id: string;
										content: string;
										role: string;
										model?: string;
									}) => ({
										id: msg.id,
										content: msg.content,
										role: msg.role,
										model: msg.model || "Talaash",
									}),
								);
							setMessages(updatedMessages);
						}
					}
				}
			} catch (_error) {
				// Silent error handling - no console logging
			}
		};

		// Check for summarization when we have 20+ messages
		if (
			messages.length >= 20 &&
			messages.length > lastSummarizedCount.current
		) {
			checkAndSummarize();
		}
	}, [currentConversationId, messages, setMessages]);

	// Reset the counter when conversation changes
	useEffect(() => {
		lastSummarizedCount.current = 0;
	}, []);

	// Listen for new conversation creation to reset counter
	useEffect(() => {
		const handleConversationCreated = () => {
			lastSummarizedCount.current = 0;
		};

		window.addEventListener("conversationCreated", handleConversationCreated);
		return () => {
			window.removeEventListener(
				"conversationCreated",
				handleConversationCreated,
			);
		};
	}, []);

	return null; // This component doesn't render anything
}
