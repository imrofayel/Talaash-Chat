"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export function UserSync() {
	const { user, isLoaded } = useUser();

	useEffect(() => {
		const syncUser = async () => {
			if (isLoaded && user) {
				try {
					const response = await fetch("/api/user/sync", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							clerkId: user.id,
							email: user.primaryEmailAddress?.emailAddress || "",
							firstName: user.firstName || "",
							lastName: user.lastName || "",
							imageUrl: user.imageUrl || "",
						}),
					});

					if (!response.ok) {
						console.error("Failed to sync user:", await response.text());
					}
				} catch (error) {
					console.error("Error syncing user:", error);
				}
			}
		};

		syncUser();
	}, [isLoaded, user]);

	return null; // This component doesn't render anything
}
