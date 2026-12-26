import { useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BRIGHT_RED, BROWN, CREAM, DARK_RED, RED, STEEL } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const Hammer = () => (
	<Solid>
		<mesh castShadow position={[0, 0.3, 0]}>
			<cylinderGeometry args={[0.032, 0.042, 0.62, 14]} />
			<meshStandardMaterial color={BRIGHT_RED} roughness={0.6} />
		</mesh>
		{[0.2, 0.28].map((y) => (
			<mesh key={y} position={[0, y, 0]}>
				<cylinderGeometry args={[0.042, 0.043, 0.03, 14]} />
				<meshStandardMaterial color={CREAM} roughness={0.7} />
			</mesh>
		))}
		<mesh castShadow position={[0.03, 0.62, 0]}>
			<boxGeometry args={[0.18, 0.1, 0.1]} />
			<meshStandardMaterial color={BROWN} roughness={0.5} />
		</mesh>
		<mesh castShadow position={[0.15, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
			<cylinderGeometry args={[0.07, 0.07, 0.08, 18]} />
			<meshStandardMaterial color={BROWN} roughness={0.5} />
		</mesh>
		{/* The claw */}
		{[-1, 1].map((side) => (
			<mesh
				key={side}
				castShadow
				position={[-0.12, 0.6, side * 0.027]}
				rotation={[0, 0, 0.45]}>
				<boxGeometry args={[0.18, 0.045, 0.035]} />
				<meshStandardMaterial color={BROWN} roughness={0.5} />
			</mesh>
		))}
	</Solid>
);

const Screwdriver = () => (
	<Solid>
		<mesh castShadow position={[0, 0.22, 0]}>
			<cylinderGeometry args={[0.02, 0.02, 0.44, 10]} />
			<meshStandardMaterial color={STEEL} metalness={0.4} roughness={0.35} />
		</mesh>
		<mesh castShadow position={[0, 0.55, 0]}>
			<capsuleGeometry args={[0.058, 0.17, 6, 16]} />
			<meshStandardMaterial color={BRIGHT_RED} roughness={0.45} />
		</mesh>
		<mesh position={[0, 0.655, 0]}>
			<sphereGeometry args={[0.05, 16, 12]} />
			<meshStandardMaterial color={CREAM} roughness={0.6} />
		</mesh>
	</Solid>
);

/** The tools wait in their box, then rise up and cross like the drawing. */
const SkillsToolbox = () => {
	const hammer = useRef<THREE.Group>(null);
	const screwdriver = useRef<THREE.Group>(null);

	useTileVisit("skills", (open, time) => {
		if (!hammer.current || !screwdriver.current) return;
		const rise = THREE.MathUtils.smoothstep(open, 0, 0.6);
		const cross = THREE.MathUtils.smoothstep(open, 0.4, 1);
		// They tap together, with a rest between taps.
		const tap = Math.max(0, Math.sin(time * 5)) * 0.09 * cross;
		hammer.current.position.set(0.17 + cross * 0.06, 0.02 + rise * 0.32, 0.05);
		hammer.current.rotation.z = cross * (0.62 - tap);
		screwdriver.current.position.set(
			-0.17 - cross * 0.06,
			0.02 + rise * 0.32,
			-0.06,
		);
		screwdriver.current.rotation.z = -cross * (0.62 - tap);
	});

	return (
		<Hover position={[3.88, 0.1, 0.72]} rotation={[0, -0.12, 0]}>
			<Solid>
				{[-1, 1].map((side) => (
					<RoundedBox
						key={side}
						args={[0.84, 0.32, 0.04]}
						radius={0.018}
						position={[0, 0.16, side * 0.18]}
						castShadow
						receiveShadow>
						<meshStandardMaterial color={RED} roughness={0.6} />
					</RoundedBox>
				))}
				{[-1, 1].map((side) => (
					<mesh key={side} castShadow position={[side * 0.4, 0.16, 0]}>
						<boxGeometry args={[0.04, 0.3, 0.34]} />
						<meshStandardMaterial color={DARK_RED} roughness={0.7} />
					</mesh>
				))}
				<mesh position={[0, 0.16, 0.205]}>
					<boxGeometry args={[0.18, 0.09, 0.02]} />
					<meshStandardMaterial color={CREAM} roughness={0.7} />
				</mesh>
			</Solid>
			<group ref={hammer} position={[0.17, 0.02, 0.05]}>
				<Hammer />
			</group>
			<group ref={screwdriver} position={[-0.17, 0.02, -0.06]}>
				<Screwdriver />
			</group>
		</Hover>
	);
};

export default SkillsToolbox;
