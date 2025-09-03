"use client";

import { useState, useEffect, useCallback } from "react";
import { useChatStore } from "@/store/chat";
import { Button } from "@/components/ui/button";
import { Trash2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function ConversationSidebar() {
	const {
		conversations,
		setConversations,
		currentConversationId,
		setCurrentConversationId,
		removeConversation,
		setMessages,
	} = useChatStore();

	const [_isOpen, _setIsOpen] = useState(false);

	const loadConversations = useCallback(async () => {
		try {
			const response = await fetch("/api/conversations");
			if (response.ok) {
				const data = await response.json();
				setConversations(data.conversations);
			}
		} catch (error) {
			console.error("Error loading conversations:", error);
		}
	}, [setConversations]);

	// Load conversations on mount
	useEffect(() => {
		loadConversations();
	}, [loadConversations]);

	// Listen for new conversation creation
	useEffect(() => {
		const handleConversationCreated = () => {
			loadConversations();
		};

		window.addEventListener("conversationCreated", handleConversationCreated);
		return () => {
			window.removeEventListener(
				"conversationCreated",
				handleConversationCreated,
			);
		};
	}, [loadConversations]);

	const selectConversation = async (conversationId: string) => {
		try {
			const response = await fetch(`/api/conversations/${conversationId}`);
			if (response.ok) {
				const data = await response.json();
				setCurrentConversationId(conversationId);

				// Convert database messages to store format
				const messages = data.conversation.messages.map(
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

				setMessages(messages);
			}
		} catch (error) {
			console.error("Error loading conversation:", error);
		}
	};

	const deleteConversation = async (conversationId: string) => {
		try {
			const response = await fetch(`/api/conversations/${conversationId}`, {
				method: "DELETE",
			});

			if (response.ok) {
				removeConversation(conversationId);
				if (currentConversationId === conversationId) {
					setCurrentConversationId(null);
					setMessages([]);
				}
			}
		} catch (error) {
			console.error("Error deleting conversation:", error);
		}
	};

	return (
		<div className="w-64 bg-white/80 dark:bg-emerald-950/50 backdrop-blur-2xl border-r border-[#899c8d] dark:border-white/10 h-full flex flex-col">
			<div className="p-4 border-b border-[#899c8d] dark:border-white/10">
				<h1 className="italic text-3xl fraunces !text-[#5e7e5f] dark:!text-white/85">
					Talaash
				</h1>
			</div>

			<div className="flex-1 overflow-y-auto p-2">
				{conversations.length === 0 ? (
					<div className="text-center text-[#435346] dark:text-white/70 py-8">
						<MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
						<p className="text-sm">No conversations yet</p>
						<p className="text-xs opacity-75">Start a new chat to begin</p>
					</div>
				) : (
					<div className="space-y-1">
						{conversations.map((conversation) => (
							<button
								key={conversation.id}
								type="button"
								className={cn(
									"group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors w-full text-left",
									currentConversationId === conversation.id
										? "bg-[#e5f0df] dark:bg-emerald-900/50 border border-[#899c8d] dark:border-white/10"
										: "hover:bg-[#fcf8f2] dark:hover:bg-emerald-900/30",
								)}
								onClick={() => selectConversation(conversation.id)}
							>
								<div className="flex-1 min-w-0">
									<p className="text-sm font-medium text-[#435346] dark:text-white/85 truncate">
										{conversation.title}
									</p>
									<p className="text-xs text-[#435346]/60 dark:text-white/60">
										{conversation._count?.messages || 0} messages
									</p>
								</div>

								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button
											variant="ghost"
											size="sm"
											className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
											onClick={(e) => e.stopPropagation()}
										>
											<Trash2 className="w-3 h-3" />
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Delete Conversation</AlertDialogTitle>
											<AlertDialogDescription>
												Are you sure you want to delete this conversation? This
												action cannot be undone.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Cancel</AlertDialogCancel>
											<AlertDialogAction
												onClick={() => deleteConversation(conversation.id)}
												className="bg-red-500 hover:bg-red-600"
											>
												Delete
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</button>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
