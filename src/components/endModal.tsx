import { useContext, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import gsap from "gsap";
import { GameContext } from "@/context/gameContext";
import { drawFinishCard, headline } from "@/lib/finishCard";
import { readJourney, resetJourney } from "@/lib/journey";
import { prefersShareSheet } from "@/lib/share";
import { usePrefersReducedMotion } from "@/lib/useMoble";
import ShareButton from "./shareButton";
import { Button } from "./ui/button";

const SECTIONS = [
	{ label: "My skills", position: 4 },
	{ label: "My projects", position: 5 },
	{ label: "Contact me", position: 8 },
	{ label: "My resume", position: 11 },
];

/** Into the cheer, when the arms are up. */
const PHOTO_DELAY = 1500;
/** Leaves time to watch the celebration first. */
const MODAL_DELAY = 5000;

const EndModal = () => {
	const gameContext = useContext(GameContext);
	const boardName = gameContext?.boardName;
	const setBoardPosition = gameContext?.setBoardPosition;
	const finished = boardName === "gameOver" || boardName === "special";

	const [showModal, setShowModal] = useState(false);
	const [journey, setJourney] = useState(readJourney);
	const [card, setCard] = useState<{ file: File; url: string } | null>(null);
	const popupRef = useRef<HTMLDivElement>(null);
	const reducedMotion = usePrefersReducedMotion();

	useEffect(() => {
		if (!finished) return;
		let cancelled = false;
		let url = "";
		const done = readJourney();
		setJourney(done);

		const photo = window.setTimeout(async () => {
			// The words and the link still work if the picture can't be made.
			const file = await drawFinishCard(done).catch(() => null);
			if (!file || cancelled) return;
			url = URL.createObjectURL(file);
			setCard({ file, url });
		}, PHOTO_DELAY);
		const modal = window.setTimeout(() => setShowModal(true), MODAL_DELAY);

		return () => {
			cancelled = true;
			window.clearTimeout(photo);
			window.clearTimeout(modal);
			if (url) URL.revokeObjectURL(url);
			setCard(null);
			setShowModal(false);
		};
	}, [finished]);

	useEffect(() => {
		if (!showModal || !popupRef.current || reducedMotion) return;
		const tween = gsap.fromTo(
			popupRef.current,
			{ xPercent: 100, opacity: 0 },
			{ xPercent: 0, opacity: 1, duration: 0.8, ease: "power2.out" },
		);
		return () => {
			tween.revert();
		};
	}, [showModal, reducedMotion]);

	const leaveFor = (position: number) => {
		// Wherever they go from here, the next finish is counted from scratch.
		resetJourney();
		setBoardPosition?.(position);
		setShowModal(false);
	};

	if (!showModal) return null;

	return (
		<div
			ref={popupRef}
			role="dialog"
			aria-labelledby="end-title"
			className="no-scrollbar fixed bottom-0 z-[2000] max-h-svh w-full overflow-y-auto rounded-t-lg bg-cloud-pop bg-cover bg-top bg-no-repeat lg:left-[20%] lg:w-7/12">
			<div className="mx-auto w-10/12 pb-8 pt-16 text-center text-lg text-slate-700 lg:pt-24">
				<h2
					id="end-title"
					className="font-fraunces text-3xl italic text-orange-400 lg:text-4xl">
					You made it {headline(journey)}!
				</h2>
				<p className="mt-2">Thank you for playing all the way round.</p>

				<div className="mt-4 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
					{card && (
						<img
							src={card.url}
							alt="Your finish card: the board, your character and how many rolls it took"
							className="h-56 w-auto rounded-xl shadow-lg lg:h-64"
						/>
					)}
					<div className="flex flex-col items-stretch gap-3">
						<ShareButton
							label="Share my finish"
							text={`🎲 I finished Ufy's 3D portfolio board ${headline(journey)}. Your turn:`}
							url={window.location.origin}
							file={card?.file}
						/>
						{/* The share sheet takes the picture along; a copied link can't. */}
						{card && !prefersShareSheet() && (
							<Button
								asChild
								size="lg"
								className="border border-[#fc045c]/30 bg-white font-fraunces text-lg italic text-[#fc045c] hover:bg-[#fc045c]/10">
								<a href={card.url} download={card.file.name}>
									<Download size={18} />
									Save the picture
								</a>
							</Button>
						)}
						<Button
							size="lg"
							type="button"
							onClick={() => leaveFor(0)}
							className="bg-orange-400 font-fraunces text-lg italic text-white hover:bg-orange-500">
							Play again
						</Button>
					</div>
				</div>

				<div className="mt-5 flex flex-wrap justify-center gap-2">
					{SECTIONS.map(({ label, position }) => (
						<Button
							key={position}
							type="button"
							onClick={() => leaveFor(position)}
							className="rounded-full border border-orange-300 bg-white font-fraunces text-base italic text-orange-500 hover:bg-orange-50">
							{label}
						</Button>
					))}
				</div>

				<p className="mt-4 text-sm">
					Music by{" "}
					<a
						href="https://music.apple.com/ng/artist/the-kazez/1471408685"
						target="_blank"
						rel="noreferrer"
						className="font-bold underline">
						The Kazez
					</a>
					. Avatars from{" "}
					<a
						href="https://readyplayer.me"
						target="_blank"
						rel="noreferrer"
						className="font-bold underline">
						Ready Player Me
					</a>
					, who saved me a lot of time.
				</p>
			</div>
		</div>
	);
};

export default EndModal;
