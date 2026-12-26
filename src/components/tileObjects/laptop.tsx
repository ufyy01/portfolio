import { useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BROWN, CREAM, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const WIDTH = 0.92;
const DEPTH = 0.6;

/** Shut until visited, then it opens, lights up and draws its squiggle. */
const Laptop = () => {
	const lid = useRef<THREE.Group>(null);
	const screen = useRef<THREE.MeshStandardMaterial>(null);

	const squiggle = useMemo(() => {
		const points = Array.from(
			{ length: 15 },
			(_, i) =>
				new THREE.Vector3(-0.28 + i * 0.04, Math.sin(i * 1.35) * 0.11, 0),
		);
		return new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3(points),
			90,
			0.016,
			6,
		);
	}, []);

	useTileVisit("laptop", (open, time) => {
		if (!lid.current || !screen.current) return;
		lid.current.rotation.x = -open * 1.95;
		const lit = THREE.MathUtils.smoothstep(open, 0.6, 1);
		screen.current.emissiveIntensity = lit * 0.55;
		// Two seconds to draw, a second to look at it, and again.
		const drawn = time === 0 ? 1 : Math.min(1, (time % 3) / 2);
		const count = squiggle.index?.count ?? 0;
		// In whole triangles, or the end of the line frays.
		squiggle.setDrawRange(0, lit > 0 ? Math.floor((count * drawn) / 36) * 36 : 0);
	});

	return (
		<Hover position={[3.96, 0.1, 3.3]} rotation={[0, -0.12, 0]}>
			<Solid>
				<RoundedBox
					args={[WIDTH, 0.06, DEPTH]}
					radius={0.025}
					position={[0, 0.03, 0]}
					castShadow
					receiveShadow>
					<meshStandardMaterial color={RED} roughness={0.55} />
				</RoundedBox>
				<mesh position={[0, 0.062, -0.07]}>
					<boxGeometry args={[WIDTH - 0.12, 0.006, 0.32]} />
					<meshStandardMaterial color={BROWN} roughness={0.8} />
				</mesh>
				{[0, 1, 2].map((row) => (
					<mesh key={row} position={[0, 0.068, -0.17 + row * 0.1]}>
						<boxGeometry args={[WIDTH - 0.2, 0.01, 0.065]} />
						<meshStandardMaterial color={CREAM} roughness={0.8} />
					</mesh>
				))}
				<mesh position={[0, 0.062, 0.19]}>
					<boxGeometry args={[0.24, 0.006, 0.13]} />
					<meshStandardMaterial color={CREAM} roughness={0.8} />
				</mesh>
			</Solid>
			<group ref={lid} position={[0, 0.085, -DEPTH / 2 + 0.01]}>
				<RoundedBox
					args={[WIDTH, 0.04, DEPTH]}
					radius={0.018}
					position={[0, 0, DEPTH / 2]}
					castShadow>
					<meshStandardMaterial color={RED} roughness={0.55} />
				</RoundedBox>
				{/* On the underside, which is the front once it stands up. */}
				<group position={[0, -0.022, DEPTH / 2]} rotation={[Math.PI / 2, 0, 0]}>
					<mesh>
						<boxGeometry args={[WIDTH - 0.12, DEPTH - 0.12, 0.004]} />
						<meshStandardMaterial
							ref={screen}
							color={CREAM}
							emissive="#ffffff"
							emissiveIntensity={0}
						/>
					</mesh>
					<mesh geometry={squiggle} position={[0, 0, 0.006]} scale={[1.1, 1, 0.4]}>
						<meshStandardMaterial color={INK} />
					</mesh>
				</group>
			</group>
		</Hover>
	);
};

export default Laptop;
