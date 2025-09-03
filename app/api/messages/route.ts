import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const { conversationId, content, role, model } = await request.json();

		// Get user
		const user = await db.user.findUnique({
			where: { clerkId: userId },
		});

		if (!user) {
			return NextResponse.json({ error: "User not found" }, { status: 404 });
		}

		// Verify conversation belongs to user
		const conversation = await db.conversation.findFirst({
			where: {
				id: conversationId,
				userId: user.id,
			},
		});

		if (!conversation) {
			return NextResponse.json(
				{ error: "Conversation not found" },
				{ status: 404 },
			);
		}

		// Create message
		const message = await db.message.create({
			data: {
				content,
				role,
				model,
				conversationId,
			},
		});

		// Update conversation timestamp
		await db.conversation.update({
			where: { id: conversationId },
			data: { updatedAt: new Date() },
		});

		return NextResponse.json({ message });
	} catch (error) {
		console.error("Error creating message:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 },
		);
	}
}
