import { useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BRIGHT_RED, CREAM, DARK_RED, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const WIDTH = 0.8;
const HEIGHT = 0.56;
/** The lines of the page: how far down, how long, and in what. */
const LINES = [
	{ y: 0.2, width: 0.28, thick: 0.035, colour: RED },
	{ y: 0.13, width: 0.46, thick: 0.016, colour: INK },
	{ y: 0.08, width: 0.5, thick: 0.016, colour: INK },
	{ y: 0.03, width: 0.42, thick: 0.016, colour: INK },
	{ y: -0.04, width: 0.2, thick: 0.026, colour: RED },
	{ y: -0.1, width: 0.48, thick: 0.016, colour: INK },
];

/** The folder leans open and offers up the page inside. */
const ResumeFolder = () => {
	const front = useRef<THREE.Group>(null);
	const page = useRef<THREE.Group>(null);

	useTileVisit("resume", (open, time) => {
		if (!front.current || !page.current) return;
		front.current.rotation.x =
			0.05 + THREE.MathUtils.smoothstep(open, 0, 0.6) * 0.4;
		const rise = THREE.MathUtils.smoothstep(open, 0.3, 1);
		page.current.position.y =
			0.31 + rise * 0.36 + Math.sin(time * 2.4) * 0.02 * rise;
		page.current.rotation.z = Math.sin(time * 1.6) * 0.03 * rise;
	});

	return (
		<Hover position={[-2.78, 0.1, 0.3]} rotation={[0, 0.05, 0]}>
			<Solid>
				<RoundedBox
					args={[WIDTH, HEIGHT, 0.03]}
					radius={0.014}
					position={[0, HEIGHT / 2, -0.06]}
					castShadow>
					<meshStandardMaterial color={DARK_RED} roughness={0.7} />
				</RoundedBox>
				<RoundedBox
					args={[0.3, 0.12, 0.03]}
					radius={0.014}
					position={[-0.22, HEIGHT + 0.03, -0.06]}
					castShadow>
					<meshStandardMaterial color={DARK_RED} roughness={0.7} />
				</RoundedBox>
			</Solid>
			<group ref={page} position={[0, 0.31, -0.025]}>
				<Solid>
					<mesh castShadow>
						<boxGeometry args={[0.66, 0.54, 0.012]} />
						<meshStandardMaterial color={CREAM} roughness={0.85} />
					</mesh>
					{LINES.map(({ y, width, thick, colour }) => (
						<mesh key={y} position={[-0.27 + width / 2, y, 0.008]}>
							<boxGeometry args={[width, thick, 0.004]} />
							<meshStandardMaterial color={colour} />
						</mesh>
					))}
				</Solid>
			</group>
			{/* Hinged along the bottom edge. */}
			<group ref={front} position={[0, 0.01, 0.01]} rotation={[0.05, 0, 0]}>
				<RoundedBox
					args={[WIDTH, HEIGHT - 0.05, 0.03]}
					radius={0.014}
					position={[0, (HEIGHT - 0.05) / 2, 0]}
					castShadow
					receiveShadow>
					<meshStandardMaterial color={BRIGHT_RED} roughness={0.65} />
				</RoundedBox>
			</group>
		</Hover>
	);
};

export default ResumeFolder;
