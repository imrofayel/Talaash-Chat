export const runtime = "nodejs";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		// Get user data from Clerk
		let clerkUser: any;
		try {
			const client = await clerkClient();
			clerkUser = await client.users.getUser(userId);
		} catch (error: unknown) {
			// Check if it's a "not found" error
			const isNotFoundError =
				(error as any)?.status === 404 ||
				(error as any)?.message?.includes("not found") ||
				(error as any)?.message?.includes("User not found");

			if (isNotFoundError) {
				return NextResponse.json(
					{ error: "User not found in Clerk" },
					{ status: 404 },
				);
			}
			// Re-throw unexpected errors
			throw error;
		}

		// Sync user with database (upsert to handle existing users)
		const user = await prisma.user.upsert({
			where: {
				clerkUserId: userId,
			},
			update: {
				email: clerkUser.primaryEmailAddress?.emailAddress || null,
				name:
					clerkUser.fullName ||
					`${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
					null,
				avatar: clerkUser.imageUrl || null,
			},
			create: {
				clerkUserId: userId,
				email: clerkUser.primaryEmailAddress?.emailAddress || null,
				name:
					clerkUser.fullName ||
					`${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
					null,
				avatar: clerkUser.imageUrl || null,
			},
			select: {
				id: true,
				clerkUserId: true,
				name: true,
				email: true,
				avatar: true,
			},
		});

		return NextResponse.json({ user });
	} catch (error) {
		console.error("User sync error:", error);
		return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
	}
}
