import { useEffect, type RefObject } from "react";
import * as THREE from "three";

/** World units per second, and the walk clip's time scale — kept equal so feet don't slide. */
export const WALK_SPEED = 1.2;

/** Fades from whatever the character was doing into `animation`. */
export function useCrossfade(
	animation: string,
	actions: Record<string, THREE.AnimationAction | null>,
	prevActionRef: RefObject<string>
) {
	useEffect(() => {
		// Prevent resetting walk cycle when continuing to walk between tiles,
		// but ensure the walk action is playing
		if (animation === "Walk" && prevActionRef.current === "Walk") {
			const walkAction = actions["Walk"];
			if (walkAction && !walkAction.isRunning()) {
				walkAction.play();
			}
			return;
		}
		const action = actions[animation];
		const prevAction = actions[prevActionRef.current];
		const isIdleEase = prevActionRef.current === "Walk" && animation === "Idle";
		const fadeDuration = isIdleEase ? 0.6 : 0.2;
		if (!action) return;
		if (animation === "Walk" || animation === "Idle") {
			action.setLoop(THREE.LoopRepeat, Infinity);
			action.clampWhenFinished = false;
		} else {
			action.setLoop(THREE.LoopOnce, 1);
			action.clampWhenFinished = true;
		}
		if (prevAction && prevAction !== action) {
			prevAction.fadeOut(fadeDuration);
			action
				.reset()
				.setEffectiveTimeScale(animation === "Walk" ? WALK_SPEED : 1)
				.setEffectiveWeight(1)
				.fadeIn(fadeDuration)
				.play();
		} else {
			action
				.reset()
				.setEffectiveTimeScale(animation === "Walk" ? WALK_SPEED : 1)
				.setEffectiveWeight(1)
				.fadeIn(fadeDuration)
				.play();
		}
		prevActionRef.current = animation;
	}, [animation, actions, prevActionRef]);
}
