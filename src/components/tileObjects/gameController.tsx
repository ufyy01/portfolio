import { useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CREAM, DARK_RED, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const BUTTONS = [
	{ x: 0.07, y: 0, colour: "#38bdf8" },
	{ x: 0, y: 0.07, colour: "#facc15" },
	{ x: -0.07, y: 0, colour: "#4ade80" },
	{ x: 0, y: -0.07, colour: "#fb7185" },
];

/** The controller with the drawing's little face, which wakes up to play. */
const GameController = () => {
	const body = useRef<THREE.Group>(null);
	const eyes = useRef<THREE.Group>(null);
	const sticks = useRef<THREE.Group>(null);
	const lights = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

	useTileVisit("controller", (open, time) => {
		if (!body.current || !eyes.current || !sticks.current) return;
		body.current.position.y =
			0.34 + open * (0.12 + Math.sin(time * 3) * 0.04);
		body.current.rotation.z = Math.sin(time * 4.2) * 0.12 * open;
		// Asleep until visited, and a blink every few seconds after that.
		const blink = time % 2.6 > 2.45 ? 0.1 : 1;
		eyes.current.scale.y = 0.15 + open * 0.85 * blink;
		sticks.current.children.forEach((stick, i) => {
			stick.rotation.x = Math.sin(time * 5 + i * 2) * 0.35 * open;
			stick.rotation.y = Math.cos(time * 4 + i) * 0.35 * open;
		});
		const lit = Math.floor(time * 4) % BUTTONS.length;
		lights.current.forEach((light, i) => {
			if (light) light.emissiveIntensity = open * (i === lit ? 1.1 : 0.15);
		});
	});

	return (
		<Hover position={[-2.82, 0.1, -1.6]} rotation={[0, 0.05, 0]}>
			<group ref={body} position={[0, 0.34, 0]} rotation={[-0.4, 0, 0]}>
				<Solid>
					<RoundedBox args={[0.7, 0.36, 0.15]} radius={0.07} castShadow>
						<meshStandardMaterial color={RED} roughness={0.5} />
					</RoundedBox>
					{[-1, 1].map((side) => (
						<group key={side}>
							<mesh
								castShadow
								position={[side * 0.33, -0.1, 0]}
								rotation={[0, 0, side * 0.3]}>
								<capsuleGeometry args={[0.1, 0.24, 8, 18]} />
								<meshStandardMaterial color={DARK_RED} roughness={0.55} />
							</mesh>
							<mesh position={[side * 0.24, 0.18, -0.02]}>
								<boxGeometry args={[0.17, 0.05, 0.09]} />
								<meshStandardMaterial color={INK} roughness={0.7} />
							</mesh>
						</group>
					))}

					<mesh position={[0, 0.07, 0.077]}>
						<boxGeometry args={[0.24, 0.15, 0.012]} />
						<meshStandardMaterial color={CREAM} roughness={0.6} />
					</mesh>
					{[-1, 1].map((side) => (
						<mesh
							key={side}
							position={[side * 0.018, 0.05, 0.086]}
							rotation={[0, 0, Math.PI]}>
							<torusGeometry args={[0.018, 0.006, 6, 12, Math.PI]} />
							<meshStandardMaterial color={INK} />
						</mesh>
					))}

					<group position={[-0.25, 0.06, 0.08]}>
						<mesh>
							<boxGeometry args={[0.13, 0.042, 0.03]} />
							<meshStandardMaterial color={INK} roughness={0.7} />
						</mesh>
						<mesh>
							<boxGeometry args={[0.042, 0.13, 0.03]} />
							<meshStandardMaterial color={INK} roughness={0.7} />
						</mesh>
					</group>
				</Solid>
				<group ref={eyes} position={[0, 0.085, 0.086]} scale={[1, 0.15, 1]}>
					{[-1, 1].map((side) => (
						<mesh key={side} position={[side * 0.055, 0, 0]}>
							<sphereGeometry args={[0.02, 12, 10]} />
							<meshStandardMaterial color={INK} />
						</mesh>
					))}
				</group>
				<group position={[0.25, 0.06, 0.08]}>
					{BUTTONS.map(({ x, y, colour }, i) => (
						<mesh key={colour} position={[x * 0.8, y * 0.8, 0]}>
							<sphereGeometry args={[0.028, 14, 10]} />
							<meshStandardMaterial
								ref={(material) => {
									lights.current[i] = material;
								}}
								color={colour}
								emissive={colour}
								emissiveIntensity={0}
							/>
						</mesh>
					))}
				</group>
				<group ref={sticks}>
					{[-1, 1].map((side) => (
						<group key={side} position={[side * 0.13, -0.085, 0.07]}>
							<mesh castShadow position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
								<cylinderGeometry args={[0.06, 0.05, 0.05, 20]} />
								<meshStandardMaterial color={INK} roughness={0.8} />
							</mesh>
						</group>
					))}
				</group>
			</group>
		</Hover>
	);
};

export default GameController;
