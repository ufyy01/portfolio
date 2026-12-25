import { useContext, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GameContext } from "@/context/gameContext";
import { usePrefersReducedMotion } from "@/lib/useMoble";

/**
 * Runs a tile object's reaction to the character standing on its tile.
 *
 * `open` eases from 0 to 1 on landing and back again on leaving. `time` drives
 * anything that keeps moving meanwhile, and stands still for visitors who have
 * asked for less motion. Nothing runs while nobody is there.
 */
export function useTileVisit(
	tile: string,
	animate: (open: number, time: number) => void,
) {
	const gameContext = useContext(GameContext);
	const visiting = gameContext?.boardName === tile && !gameContext.isWalking;
	const reducedMotion = usePrefersReducedMotion();
	const open = useRef(0);
	const time = useRef(0);
	const settled = useRef(false);

	useFrame((_, delta) => {
		if (!visiting && settled.current) return;
		open.current = THREE.MathUtils.damp(
			open.current,
			visiting ? 1 : 0,
			4,
			delta,
		);
		settled.current = !visiting && open.current < 0.001;
		if (settled.current) open.current = time.current = 0;
		else if (visiting && !reducedMotion) time.current += delta;
		animate(open.current, time.current);
	});
}
