import { Button } from "@/components/ui/button";
import { GameContext } from "@/context/gameContext";
import { useContext, useState, type ComponentType } from "react";

import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import {
	drawerBody,
	drawerCard,
	drawerCloseButton,
	drawerHeading,
	drawerPanel,
} from "@/lib/drawerStyles";
import { useOverflowHint } from "@/lib/useOverflowHint";
import { ChevronDown } from "lucide-react";
import WordShuffle from "@/components/wordShuffle";
import FlipCard from "@/components/flipCard";
import Sudoku from "@/components/sudoku";
import DanfoDash from "@/components/danfoDash";
import JollofMerge from "@/components/jollofMerge";
import TalkingDrum from "@/components/talkingDrum";
import ShareButton from "@/components/shareButton";
import {
	dailyResultText,
	dailySession,
	dailyUrl,
	gameInfo,
	GAMES,
	sessionFromUrl,
	todaysPuzzle,
	type GameId,
	type GameProps,
	type GameSession,
} from "@/lib/games";
import { bestScore, dailyScore } from "@/lib/gameScores";
import { newSeed } from "@/lib/rng";

const GAME_COMPONENTS: Record<GameId, ComponentType<GameProps>> = {
	danfoDash: DanfoDash,
	jollofMerge: JollofMerge,
	talkingDrum: TalkingDrum,
	wordShuffle: WordShuffle,
	flipCard: FlipCard,
	sudoku: Sudoku,
};

const DailyCard = ({ onPlay }: { onPlay: () => void }) => {
	const daily = todaysPuzzle();
	const score = dailyScore(daily);

	return (
		<div
			className={`${drawerCard} flex flex-col gap-3 bg-gradient-to-r from-[#fc045c]/10 to-orange-200/50 p-4 sm:flex-row sm:items-center`}>
			<span className="flex-1">
				<span className="block font-fraunces text-xl italic text-[#fc045c]">
					Daily Word Shuffle #{daily.number}
				</span>
				<span className="block text-sm text-slate-600 md:text-base">
					{score === null
						? "One grid a day, the same for everyone. Your first try counts."
						: `You found ${score} today. A new grid arrives at midnight.`}
				</span>
			</span>
			{score === null ? (
				<Button
					size="lg"
					onClick={onPlay}
					className="bg-[#fc045c] font-fraunces text-lg italic text-white hover:bg-[#d0034c]">
					Play today's
				</Button>
			) : (
				<ShareButton
					label="Share my result"
					text={dailyResultText(daily, score)}
					url={dailyUrl()}
				/>
			)}
		</div>
	);
};

/**
 * Waits for a tap before starting: a link opens while the board is still
 * loading, and a sixty-second clock shouldn't run behind a loading screen.
 */
const InviteCard = ({
	session,
	onAccept,
	onDecline,
}: {
	session: GameSession;
	onAccept: () => void;
	onDecline: () => void;
}) => {
	const info = gameInfo(session.game);
	return (
		<div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4">
			<div className={`${drawerCard} w-full max-w-md p-6 text-center`}>
				<div className="text-6xl">{info.icon}</div>
				<DrawerTitle className={`${drawerHeading} mt-3 text-3xl`}>
					{session.daily
						? `Daily Shuffle #${session.daily.number}`
						: "You've been challenged!"}
				</DrawerTitle>
				<DrawerDescription className={`${drawerBody} mt-3 text-lg`}>
					{session.target !== undefined
						? `A friend ${info.describe(session.target)} in ${info.name}. You get exactly the same start. Can you beat it?`
						: "One grid a day, the same for everyone. You have sixty seconds."}
				</DrawerDescription>
				<div className="mt-6 flex flex-wrap justify-center gap-3">
					<Button
						size="lg"
						onClick={onAccept}
						className="bg-[#fc045c] font-fraunces text-xl italic text-white hover:bg-[#d0034c]">
						{session.daily ? "Play" : "Challenge accepted"}
					</Button>
					<Button
						size="lg"
						onClick={onDecline}
						className="border border-orange-700/20 bg-white font-fraunces text-lg italic text-orange-700 hover:bg-orange-50">
						See all games
					</Button>
				</div>
			</div>
		</div>
	);
};

const Controller = () => {
	const gameContext = useContext(GameContext);
	const showMore = gameContext?.showMore;
	const setShowMore = gameContext?.setShowMore;
	const boardName = gameContext?.boardName || "default";
	const words = gameContext?.visitorType ?? "other";

	const [invite, setInvite] = useState(() =>
		sessionFromUrl(window.location.search),
	);
	const [session, setSession] = useState<GameSession | null>(null);
	/** Remounts the game, which is how a restart starts clean. */
	const [run, setRun] = useState(0);

	const play = (next: GameSession) => {
		setSession(next);
		setRun((count) => count + 1);
	};

	const closeInvite = () => {
		setInvite(null);
		// Spent: a reload shouldn't ask again.
		window.history.replaceState(window.history.state, "", "/games");
	};

	const restart = () => {
		if (!session) return;
		// A challenge is replayed as dealt; anything else gets a fresh one.
		play(
			session.target !== undefined
				? session
				: { game: session.game, seed: newSeed(), words },
		);
	};

	const game = session?.game ?? null;
	/** Gets the whole screen: no margins, and no footer under it. */
	const immersive = game === "danfoDash";
	const Game = game && GAME_COMPONENTS[game];
	const gameView = session && Game && (
		<Game
			key={run}
			session={session}
			onRestart={restart}
			onBack={() => setSession(null)}
		/>
	);

	// Keyed on both, because the picker is only in the tree while the drawer is
	// open and no game is running — measuring before that lands on a null ref.
	const { ref: scrollRef, hasMore } = useOverflowHint<HTMLDivElement>(
		`${showMore}:${game}:${invite === null}`,
	);

	if (!showMore || boardName !== "controller") {
		return null;
	}

	return (
		<>
			{game !== "wordShuffle" && (
				<Drawer open={showMore} onOpenChange={setShowMore}>
					{/* Height stays fixed at every width: the games size their board
					    against the space left over, and `md:h-auto` would leave that
					    space undefined. Taller than the other drawers, and stated
					    through the direction variant because DrawerContent's own
					    `data-[vaul-drawer-direction=bottom]:max-h-[80vh]` outranks a
					    plain max-height and was quietly clipping the stage. */}
					<DrawerContent
						className={`${drawerPanel} ${
							immersive
								? "h-[100svh] pb-0 md:w-screen [&>div:first-child]:!hidden data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[100svh]"
								: "h-[92svh] data-[vaul-drawer-direction=bottom]:max-h-[92svh]"
						}`}
						style={{ WebkitOverflowScrolling: "touch" }}>
						{game ? (
							<>
								<DrawerTitle className="sr-only">Game break</DrawerTitle>
								<DrawerDescription className="sr-only">
									One of the mini-games from the board.
								</DrawerDescription>
								{/* No scroll container here — a game that scrolls is a game
								    you're playing half of. */}
								<div 
									className={`flex min-h-0 flex-1 flex-col ${immersive ? "" : "px-3 pt-3 md:px-6 md:pt-4"}`}>
									{gameView}
								</div>
							</>
						) : invite ? (
							<InviteCard
								session={invite}
								onAccept={() => {
									play(invite);
									closeInvite();
								}}
								onDecline={closeInvite}
							/>
						) : (
							<div className="relative flex min-h-0 flex-1 flex-col">
								<div
									ref={scrollRef}
									className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain pr-2"
									style={{ WebkitOverflowScrolling: "touch" }}>
									{/* Layout lives in index.css (.game-intro / .game-picker): the
								    picker has to react to viewport height, not just width, and
								    Tailwind's breakpoints only see width. */}
									<div className="game-intro mx-auto w-11/12 py-4">
										<DrawerHeader className="px-0">
											<DrawerTitle
												className={`${drawerHeading} text-start text-3xl md:text-4xl`}>
												Game Break!
											</DrawerTitle>
											<DrawerDescription
												className={`${drawerBody} mt-2 text-pretty text-start text-base md:text-lg`}>
												I'm a lover of logic puzzles and games. Here are a few
												of my favourites — pick one and take a minute off the
												board.
											</DrawerDescription>
										</DrawerHeader>

										<DailyCard onPlay={() => play(dailySession())} />

										<div className="game-picker">
											{GAMES.map((entry) => (
												<button
													key={entry.id}
													type="button"
													onClick={() =>
														play({ game: entry.id, seed: newSeed(), words })
													}
													className={`${drawerCard} p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl md:p-5`}>
													<span className="text-4xl">{entry.icon}</span>
													<span className="flex-1">
														<span className="block font-fraunces text-xl italic text-[#fc045c]">
															{entry.name}
														</span>
														<span className="block text-sm text-slate-600 md:text-base">
															{entry.blurb}
														</span>
														{bestScore(entry.id) > 0 && (
															<span className="mt-1 block text-sm font-semibold text-emerald-700">
																Best: you {entry.describe(bestScore(entry.id))}
															</span>
														)}
													</span>
													<span className="rounded-full bg-[#fc045c] px-4 py-1.5 text-sm font-semibold text-white">
														Play
													</span>
												</button>
											))}
										</div>
									</div>
								</div>

								{hasMore && (
									<div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-0.5">
										<ChevronDown
											size={24}
											className="animate-bounce rounded-full bg-[#fc045c] text-white shadow-md"
										/>
									</div>
								)}
							</div>
						)}

						{!immersive && (
							<DrawerFooter className={game ? "py-2" : "py-3"}>
								<DrawerClose asChild>
									<Button size="lg" className={drawerCloseButton}>
										Back to board
									</Button>
								</DrawerClose>
							</DrawerFooter>
						)}
					</DrawerContent>
				</Drawer>
			)}
			{game === "wordShuffle" && gameView}
		</>
	);
};

export default Controller;
