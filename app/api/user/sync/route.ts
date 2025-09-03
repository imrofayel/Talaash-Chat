import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const { email, firstName, lastName, imageUrl } = await request.json();

		// Check if user exists
		let user = await db.user.findUnique({
			where: { clerkId: userId },
		});

		if (!user) {
			// Create new user
			user = await db.user.create({
				data: {
					clerkId: userId,
					email: email || "",
					firstName: firstName || "",
					lastName: lastName || "",
					imageUrl: imageUrl || "",
				},
			});
		} else {
			// Update existing user with latest data
			user = await db.user.update({
				where: { clerkId: userId },
				data: {
					email: email || user.email,
					firstName: firstName || user.firstName,
					lastName: lastName || user.lastName,
					imageUrl: imageUrl || user.imageUrl,
				},
			});
		}

		return NextResponse.json({ user });
	} catch (error) {
		console.error("Error syncing user:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 },
		);
	}
}
