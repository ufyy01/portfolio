import { useRef } from "react";
import * as THREE from "three";
import { BRIGHT_RED, BROWN, CREAM, INK, RED, STEEL } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const PAGE = { width: 0.82, height: 0.62 };

/** A flip chart: the blank red sheet goes over the top to show some work. */
const ProjectEasel = () => {
	const sheet = useRef<THREE.Group>(null);
	const bars = useRef<THREE.Group>(null);

	useTileVisit("projects", (open, time) => {
		if (!sheet.current || !bars.current) return;
		// Nearly the whole way round, to hang down behind the board.
		sheet.current.rotation.x =
			-THREE.MathUtils.smoothstep(open, 0, 0.9) * (Math.PI * 2 - 0.2);
		bars.current.children.forEach((bar, i) => {
			const height =
				0.55 + (i % 3) * 0.22 + Math.sin(time * 2.2 + i * 1.4) * 0.18;
			bar.scale.y = Math.max(0.05, height * open);
		});
	});

	return (
		<Hover position={[3.86, 0.1, -1.3]} rotation={[0, -0.12, 0]}>
			<Solid>
				{[-1, 1].map((side) => (
					<mesh
						key={side}
						castShadow
						position={[side * 0.27, 0.53, -0.05]}
						rotation={[-0.06, 0, side * 0.1]}>
						<boxGeometry args={[0.055, 1.08, 0.05]} />
						<meshStandardMaterial color={BROWN} roughness={0.8} />
					</mesh>
				))}
				<mesh castShadow position={[0, 0.5, -0.26]} rotation={[0.36, 0, 0]}>
					<boxGeometry args={[0.055, 1.08, 0.05]} />
					<meshStandardMaterial color={BROWN} roughness={0.8} />
				</mesh>
				<mesh castShadow position={[0, 0.35, 0.04]}>
					<boxGeometry args={[0.92, 0.05, 0.13]} />
					<meshStandardMaterial color={BROWN} roughness={0.8} />
				</mesh>
			</Solid>

			<group position={[0, 1.02, 0.03]}>
				{/* The page underneath: a little app window with a chart in it. */}
				<Solid>
					<mesh castShadow position={[0, -PAGE.height / 2, 0]}>
						<boxGeometry args={[PAGE.width, PAGE.height, 0.03]} />
						<meshStandardMaterial color={CREAM} roughness={0.8} />
					</mesh>
					<mesh castShadow position={[0, 0.01, 0.03]}>
						<boxGeometry args={[0.26, 0.09, 0.09]} />
						<meshStandardMaterial color={STEEL} metalness={0.3} roughness={0.4} />
					</mesh>
					<group position={[0, -PAGE.height / 2, 0.018]}>
						<mesh position={[0, 0.23, 0]}>
							<boxGeometry args={[0.7, 0.07, 0.008]} />
							<meshStandardMaterial color={BRIGHT_RED} roughness={0.7} />
						</mesh>
						{[0, 1, 2].map((dot) => (
							<mesh key={dot} position={[-0.31 + dot * 0.05, 0.23, 0.006]}>
								<sphereGeometry args={[0.013, 10, 8]} />
								<meshStandardMaterial color={CREAM} />
							</mesh>
						))}
						<mesh position={[0, -0.245, 0.002]}>
							<boxGeometry args={[0.7, 0.012, 0.01]} />
							<meshStandardMaterial color={INK} />
						</mesh>
					</group>
				</Solid>
				<group position={[0, -PAGE.height / 2, 0.018]}>
					<group ref={bars} position={[0, -0.24, 0]}>
						{["#f59e0b", "#0d9488", BRIGHT_RED, "#f59e0b", "#0d9488"].map(
							(colour, i) => (
								<group key={i} position={[-0.26 + i * 0.13, 0, 0]}>
									<mesh position={[0, 0.17, 0]}>
										<boxGeometry args={[0.085, 0.34, 0.01]} />
										<meshStandardMaterial color={colour} roughness={0.7} />
									</mesh>
								</group>
							),
						)}
					</group>
				</group>
				<group ref={sheet} position={[0, 0.01, 0.045]}>
					<mesh castShadow position={[0, -PAGE.height / 2, 0]}>
						<boxGeometry args={[PAGE.width, PAGE.height, 0.014]} />
						<meshStandardMaterial color={RED} roughness={0.7} />
					</mesh>
				</group>
			</group>
		</Hover>
	);
};

export default ProjectEasel;
