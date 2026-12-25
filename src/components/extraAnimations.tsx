import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import type * as THREE from "three";

/**
 * The seven animations that only ever play in response to something the visitor
 * does — landing on a tile, winning, losing, idling long enough to wave.
 *
 * Loading them alongside Idle and Walk would mean the whole set had to arrive
 * before the intro let anyone in. Here they are fetched once the board is already on screen, behind a Suspense
 * boundary of their own, and handed back as clips when they land.
 *
 * Nothing waits on them: the crossfade in Model no-ops on an action it does not
 * have yet, and re-runs when the clip list grows, so an animation asked for a
 * moment too early simply starts as soon as its clip arrives.
 */

interface ExtraAnimationsProps {
	onLoaded: (clips: THREE.AnimationClip[]) => void;
}

const ExtraAnimations = ({ onLoaded }: ExtraAnimationsProps) => {
	// Written out rather than mapped: these are hook calls, and the linter is
	// right to want them in a fixed, visible order.
	const { animations: jump } = useGLTF("/animations/jump.glb");
	const { animations: defeated } = useGLTF("/animations/defeated.glb");
	const { animations: dance } = useGLTF("/animations/dance.glb");
	const { animations: cheering } = useGLTF("/animations/cheering.glb");
	const { animations: wave } = useGLTF("/animations/wave.glb");
	const { animations: headset } = useGLTF("/animations/headset.glb");
	const { animations: game } = useGLTF("/animations/game.glb");

	useEffect(() => {
		onLoaded([
			jump[0],
			defeated[0],
			dance[0],
			cheering[0],
			wave[0],
			headset[0],
			game[0],
		]);
	}, [onLoaded, jump, defeated, dance, cheering, wave, headset, game]);

	return null;
};

export default ExtraAnimations;
