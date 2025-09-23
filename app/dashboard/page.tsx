"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Calendar, Mail, User } from "lucide-react";
import Link from "next/link";

interface UserProfile {
	id: string;
	email: string;
	name: string | null;
	avatar: string | null;
	createdAt: string;
	updatedAt: string;
}

export default function Dashboard() {
	const { user: clerkUser, isLoaded } = useUser();
	const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchUserProfile = async () => {
			if (!isLoaded || !clerkUser) return;

			try {
				const response = await fetch("/api/user/profile");
				if (!response.ok) {
					throw new Error("Failed to fetch profile");
				}
				const data = await response.json();
				setUserProfile(data.user);
			} catch (err) {
				setError("Failed to load profile data");
				console.error("Profile fetch error:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchUserProfile();
	}, [isLoaded, clerkUser]);

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#5e7e5f] mx-auto mb-4"></div>
					<p className="text-muted-foreground">Loading your profile...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<p className="text-red-500 mb-4">{error}</p>
					<Link href="/">
						<Button variant="outline">
							<ArrowLeft className="h-4 w-4 mr-2" />
							Back to Chat
						</Button>
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto px-4 py-8 max-w-2xl">
				{/* Header */}
				<div className="flex items-center justify-between mb-8">
					<h1 className="text-3xl font-bold fraunces text-[#5e7e5f] dark:text-white/85">
						Dashboard
					</h1>
					<Link href="/">
						<Button
							variant="outline"
							size="sm"
							className="geist font-normal text-[19px] dark:!bg-emerald-950 bg-[#e5f0df] dark:!text-white/85 flex p-1 rounded-lg justify-center items-center border gap-1 dark:border-white/10 border-[#899c8d] px-1.5"
						>
							<ArrowLeft className="h-4 w-4 mr-1" />
							Back to Chat
						</Button>
					</Link>
				</div>

				{/* Profile Card */}
				<Card className="mb-6">
					<CardHeader>
						<div className="flex items-center space-x-4">
							<Avatar className="h-16 w-16">
								<AvatarImage
									src={clerkUser?.imageUrl || userProfile?.avatar || ""}
									alt={clerkUser?.fullName || userProfile?.name || ""}
								/>
								<AvatarFallback className="text-lg">
									{clerkUser?.firstName?.charAt(0) ||
										userProfile?.name?.charAt(0) ||
										"U"}
								</AvatarFallback>
							</Avatar>
							<div>
								<CardTitle className="text-xl">
									{clerkUser?.fullName || userProfile?.name || "User"}
								</CardTitle>
								<p className="text-muted-foreground">
									Member since{" "}
									{userProfile?.createdAt
										? formatDate(userProfile.createdAt)
										: "Unknown"}
								</p>
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center space-x-3">
								<Mail className="h-5 w-5 text-muted-foreground" />
								<div>
									<p className="text-sm font-medium">Email</p>
									<p className="text-sm text-muted-foreground">
										{clerkUser?.primaryEmailAddress?.emailAddress ||
											userProfile?.email ||
											"Not available"}
									</p>
								</div>
							</div>

							<div className="flex items-center space-x-3">
								<User className="h-5 w-5 text-muted-foreground" />
								<div>
									<p className="text-sm font-medium">Display Name</p>
									<p className="text-sm text-muted-foreground">
										{clerkUser?.fullName || userProfile?.name || "Not set"}
									</p>
								</div>
							</div>

							<div className="flex items-center space-x-3">
								<Calendar className="h-5 w-5 text-muted-foreground" />
								<div>
									<p className="text-sm font-medium">Joined</p>
									<p className="text-sm text-muted-foreground">
										{userProfile?.createdAt
											? formatDate(userProfile.createdAt)
											: "Unknown"}
									</p>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Stats Card (Future Enhancement) */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Activity</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-center py-8">
							<p className="text-muted-foreground">
								Activity tracking coming soon...
							</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
