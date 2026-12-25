import { useEffect, useRef, type ReactNode } from "react";
import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { onBoardHit } from "@/lib/impact";
import { usePrefersReducedMotion } from "@/lib/useMoble";

const STIFFNESS = 260;
const DAMPING = 15;

/** The board hanging in the sky: a slow drift, and a dip when the dice lands. */
const BoardMotion = ({ children }: { children: ReactNode }) => {
	const group = useRef<THREE.Group>(null);
	const dip = useRef({ y: 0, speed: 0 });
	const reducedMotion = usePrefersReducedMotion();

	useEffect(() => {
		if (reducedMotion) return;
		return onBoardHit((strength) => {
			dip.current.speed -= strength * 1.5;
		});
	}, [reducedMotion]);

	useFrame((_, delta) => {
		const spring = dip.current;
		if (!group.current || (spring.y === 0 && spring.speed === 0)) return;
		const step = Math.min(delta, 1 / 30);
		spring.speed += (-STIFFNESS * spring.y - DAMPING * spring.speed) * step;
		spring.y += spring.speed * step;
		if (Math.abs(spring.y) < 0.0005 && Math.abs(spring.speed) < 0.005) {
			spring.y = 0;
			spring.speed = 0;
		}
		group.current.position.y = spring.y;
	});

	return (
		<group ref={group}>
			{/* Kept small: at full strength the board tips far enough over half a
			    minute that it reads as the camera sinking. */}
			<Float
				enabled={!reducedMotion}
				rotationIntensity={0.22}
				floatIntensity={0.7}>
				{children}
			</Float>
		</group>
	);
};

export default BoardMotion;
