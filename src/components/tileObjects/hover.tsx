import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/lib/useMoble";

/** How far off its tile an object hangs, and how far it drifts either way. */
const HEIGHT = 0.24;
const DRIFT = 0.075;

type HoverProps = {
	position: [number, number, number];
	rotation?: [number, number, number];
	children: ReactNode;
};

/**
 * Holds a tile object in the air above its tile, bobbing and swaying a little.
 * For reduced motion it still hangs there, but keeps still.
 */
const Hover = ({ position, rotation, children }: HoverProps) => {
	const group = useRef<THREE.Group>(null);
	const reducedMotion = usePrefersReducedMotion();
	// Taken from where it stands, so that no two of them move in step.
	const phase = position[0] * 1.7 + position[2] * 2.3;
	const pace = 1.3 + Math.abs(Math.sin(phase)) * 0.4;

	useFrame(({ clock }) => {
		if (!group.current) return;
		const time = reducedMotion ? 0 : clock.elapsedTime * pace + phase;
		const sway = reducedMotion ? 0 : 1;
		group.current.position.y = HEIGHT + Math.sin(time) * DRIFT * sway;
		group.current.rotation.set(
			Math.sin(time * 0.7) * 0.04 * sway,
			Math.sin(time * 0.5) * 0.12 * sway,
			Math.cos(time * 0.8) * 0.045 * sway,
		);
	});

	return (
		<group position={position} rotation={rotation}>
			<group ref={group} position={[0, HEIGHT, 0]}>
				{children}
			</group>
		</group>
	);
};

export default Hover;
