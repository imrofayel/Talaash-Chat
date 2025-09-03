import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { shouldSummarize, summarizeConversation } from "@/lib/summarization";

export async function POST(request: NextRequest) {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const { conversationId } = await request.json();

		// Get user
		const user = await db.user.findUnique({
			where: { clerkId: userId },
		});

		if (!user) {
			return NextResponse.json({ error: "User not found" }, { status: 404 });
		}

		// Get conversation with messages
		const conversation = await db.conversation.findFirst({
			where: {
				id: conversationId,
				userId: user.id,
			},
			include: {
				messages: {
					orderBy: { createdAt: "asc" },
				},
			},
		});

		if (!conversation) {
			return NextResponse.json(
				{ error: "Conversation not found" },
				{ status: 404 },
			);
		}

		// Check if summarization is needed
		const needsSummarization = await shouldSummarize(
			conversation.messages.length,
		);

		if (!needsSummarization) {
			return NextResponse.json({
				message: "Summarization not needed",
				needsSummarization: false,
			});
		}

		// Get messages to summarize (exclude the most recent 5 messages)
		const messagesToSummarize = conversation.messages.slice(0, -5);

		if (messagesToSummarize.length === 0) {
			return NextResponse.json({
				message: "No messages to summarize",
				needsSummarization: false,
			});
		}

		// Create summary
		const summaryContent = await summarizeConversation(messagesToSummarize);

		// Save summary to database
		const summary = await db.summary.create({
			data: {
				content: summaryContent,
				originalCount: messagesToSummarize.length,
				conversationId,
			},
		});

		// Delete the summarized messages (keep recent ones)
		const messageIdsToDelete = messagesToSummarize.map((msg) => msg.id);
		await db.message.deleteMany({
			where: {
				id: { in: messageIdsToDelete },
			},
		});

		return NextResponse.json({
			summary,
			needsSummarization: true,
			messagesDeleted: messageIdsToDelete.length,
		});
	} catch (error) {
		console.error("Error summarizing conversation:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 },
		);
	}
}
