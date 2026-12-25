import { useEffect, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { share, type ShareOutcome } from "@/lib/share";

interface ShareButtonProps {
	label: string;
	text: string;
	url: string;
	file?: File | null;
	className?: string;
}

/** Shares or copies, then says which — a silent copy looks like a dead button. */
const ShareButton = ({ label, text, url, file, className }: ShareButtonProps) => {
	const [outcome, setOutcome] = useState<ShareOutcome | null>(null);

	useEffect(() => {
		if (outcome !== "copied") return;
		const timer = window.setTimeout(() => setOutcome(null), 2500);
		return () => window.clearTimeout(timer);
	}, [outcome]);

	return (
		<>
			<Button
				size="lg"
				type="button"
				onClick={async () => setOutcome(await share({ text, url, file }))}
				className={`bg-[#fc045c] font-fraunces text-lg italic text-white hover:bg-[#d0034c] ${className ?? ""}`}>
				{outcome === "copied" ? <Check size={18} /> : <Share2 size={18} />}
				<span aria-live="polite">
					{outcome === "copied" ? "Copied! Paste it anywhere" : label}
				</span>
			</Button>
			{outcome === "failed" && (
				<p className="w-full select-all break-all text-sm text-slate-600">
					{text} {url}
				</p>
			)}
		</>
	);
};

export default ShareButton;
