"use client";

import { SignInButton, SignOutButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut, LayoutDashboard } from "lucide-react";
import { useEffect, useRef } from "react";
import Link from "next/link";

export default function AuthButton() {
	const { isSignedIn, user, isLoaded } = useUser();
	const syncInProgress = useRef(false);

	// Sync user with database when they sign in
	useEffect(() => {
		const syncUser = async () => {
			if (isSignedIn && user && isLoaded && !syncInProgress.current) {
				// Check sessionStorage to prevent duplicate calls
				const syncKey = `user-sync-${user.id}`;
				if (sessionStorage.getItem(syncKey)) {
					return;
				}

				syncInProgress.current = true;
				sessionStorage.setItem(syncKey, "true");

				try {
					const res = await fetch("/api/user/sync", {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
					});

					if (!res.ok) {
						console.error("Failed to sync user:", res.status, res.statusText);
					}
				} catch (error) {
					console.error("Failed to sync user:", error);
				} finally {
					syncInProgress.current = false;
				}
			}
		};

		syncUser();
	}, [isSignedIn, user, isLoaded]);

	if (!isSignedIn) {
		return (
			<SignInButton mode="modal">
				<Button
					variant="outline"
					size="sm"
					className="geist font-normal text-[19px] dark:!bg-emerald-950 bg-[#e5f0df] dark:!text-white/85 flex p-1 rounded-lg justify-center items-center border gap-1 dark:border-white/10 border-[#899c8d] px-1.5"
				>
					<User className="h-4 w-4" />
					Sign In
				</Button>
			</SignInButton>
		);
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" className="relative h-8 w-8 rounded-full">
					<Avatar className="h-8 w-8">
						<AvatarImage src={user?.imageUrl} alt={user?.fullName || ""} />
						<AvatarFallback>{user?.firstName?.charAt(0) || "U"}</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56" align="end" forceMount>
				<div className="flex items-center justify-start gap-2 p-2">
					<div className="flex flex-col space-y-1 leading-none">
						{user?.fullName && <p className="font-medium">{user.fullName}</p>}
						{user?.primaryEmailAddress && (
							<p className="w-[200px] truncate text-sm text-muted-foreground">
								{user.primaryEmailAddress.emailAddress}
							</p>
						)}
					</div>
				</div>
				<DropdownMenuItem asChild>
					<Link
						href="/dashboard"
						className="flex items-center gap-2 cursor-pointer"
					>
						<LayoutDashboard className="h-4 w-4" />
						Dashboard
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem>
					<SignOutButton>
						<div className="flex items-center gap-2 cursor-pointer">
							<LogOut className="h-4 w-4" />
							Sign Out
						</div>
					</SignOutButton>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
