import { useContext, useEffect, useState } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { GameContext } from "@/context/gameContext";

/** Loading and the opening shot are always rough, so they aren't judged. */
const SETTLE_MS = 5000;

/**
 * Draws slightly fewer pixels on a device that can't keep up, since a smooth
 * walk matters more than the last bit of sharpness. It only ever steps down:
 * going back up would mean a visible jolt each time it changed its mind.
 */
const AdaptiveResolution = () => {
	const sceneReady = useContext(GameContext)?.sceneReady ?? false;
	const get = useThree((state) => state.get);
	const [watching, setWatching] = useState(false);

	useEffect(() => {
		if (!sceneReady) return;
		const timer = setTimeout(() => setWatching(true), SETTLE_MS);
		return () => clearTimeout(timer);
	}, [sceneReady]);

	if (!watching) return null;
	return (
		<PerformanceMonitor
			bounds={() => [52, Infinity]}
			onDecline={() => {
				const { setDpr, viewport } = get();
				setDpr(Math.max(1, viewport.dpr - 0.25));
			}}
		/>
	);
};

export default AdaptiveResolution;
