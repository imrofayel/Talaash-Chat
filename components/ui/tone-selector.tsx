"use client";

import { useChatStore } from "@/store/chat";
import { useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ToneKey } from "@/lib/tones";

const tones: { value: ToneKey; label: string }[] = [
	{ value: "friend", label: "Friendly" },
	{ value: "formal", label: "Formal" },
	{ value: "teacher", label: "Teacher" },
	{ value: "enthusiastic", label: "Enthusiastic" },
	{ value: "terse", label: "Terse" },
];

export function ToneSelector() {
	const { tone, setTone } = useChatStore();
	const [open, setOpen] = useState(false);

	const activeTone = tones.find((t) => t.value === tone)?.label ?? "Friendly";

	return (
		<div className="flex flex-col gap-2">
			<DropdownMenu open={open} onOpenChange={setOpen}>
				<DropdownMenuTrigger asChild>
					<Button
						variant="outline"
						size="sm"
						className="rounded-full text-sm px-3 py-1"
					>
						🎭 Tone: {activeTone}
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent className="w-40">
					{tones.map((t) => (
						<DropdownMenuItem
							key={t.value}
							onClick={() => {
								setTone(t.value);
								setOpen(false);
							}}
						>
							{t.label}
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
