import { SignIn } from "@clerk/nextjs";

export default function Page() {
	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<SignIn appearance={{ variables: { colorPrimary: "#5e7e5f" } }} />
		</div>
	);
}
