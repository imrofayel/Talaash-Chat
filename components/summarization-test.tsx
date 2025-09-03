"use client";

import { useState } from "react";
import { useChatStore } from "@/store/chat";
import { Button } from "@/components/ui/button";

export function SummarizationTest() {
	const { currentConversationId, messages } = useChatStore();
	const [isTesting, setIsTesting] = useState(false);
	const [result, setResult] = useState<string>("");

	const testSummarization = async () => {
		if (!currentConversationId) {
			setResult("❌ No conversation selected");
			return;
		}

		setIsTesting(true);
		setResult("🔄 Testing summarization...");

		try {
			const response = await fetch("/api/summarize", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ conversationId: currentConversationId }),
			});

			if (response.ok) {
				const data = await response.json();
				if (data.needsSummarization) {
					setResult(
						`✅ Summarization successful! Deleted ${data.messagesDeleted} messages.`,
					);
				} else {
					setResult(`ℹ️ ${data.message} (Current: ${messages.length} messages)`);
				}
			} else {
				const error = await response.text();
				setResult(`❌ Error: ${error}`);
			}
		} catch (error) {
			setResult(`❌ Error: ${error}`);
		} finally {
			setIsTesting(false);
		}
	};

	if (process.env.NODE_ENV !== "development") {
		return null; // Only show in development
	}

	return (
		<div className="fixed bottom-20 right-4 bg-white/90 dark:bg-emerald-950/90 backdrop-blur-2xl border border-[#899c8d] dark:border-white/10 rounded-lg p-3 shadow-lg z-50">
			<div className="text-xs text-[#435346] dark:text-white/70 mb-2">
				<strong>Summarization Test</strong>
				<br />
				Messages: {messages.length} | Conv: {currentConversationId?.slice(0, 8)}
				...
			</div>
			<Button
				onClick={testSummarization}
				disabled={isTesting || !currentConversationId}
				size="sm"
				className="w-full text-xs"
			>
				{isTesting ? "Testing..." : "Test Summarization"}
			</Button>
			{result && (
				<div className="text-xs mt-2 p-2 bg-gray-100 dark:bg-gray-800 rounded">
					{result}
				</div>
			)}
		</div>
	);
}
