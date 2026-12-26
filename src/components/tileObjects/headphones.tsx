import { useRef } from "react";
import * as THREE from "three";
import { BRIGHT_RED, BROWN, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

const SPAN = 0.4;
const CUP_HEIGHT = 0.24;

const Note = () => (
	<Solid>
		<mesh scale={[1.25, 0.9, 0.8]}>
			<sphereGeometry args={[0.055, 14, 10]} />
			<meshStandardMaterial color={INK} />
		</mesh>
		<mesh position={[0.055, 0.12, 0]}>
			<cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
			<meshStandardMaterial color={INK} />
		</mesh>
		<mesh position={[0.09, 0.21, 0]} rotation={[0, 0, -0.7]}>
			<boxGeometry args={[0.09, 0.035, 0.015]} />
			<meshStandardMaterial color={INK} />
		</mesh>
	</Solid>
);

/** Headphones that dance, with a couple of notes drifting out of them. */
const Headphones = () => {
	const body = useRef<THREE.Group>(null);
	const notes = useRef<THREE.Group>(null);

	useTileVisit("headset", (open, time) => {
		if (!body.current || !notes.current) return;
		const beat = Math.abs(Math.sin(time * 5.2)) * open;
		body.current.position.y = beat * 0.15;
		body.current.rotation.z = Math.sin(time * 5.2) * 0.13 * open;
		body.current.scale.set(1 + (open - beat) * 0.07, 1 - (open - beat) * 0.09, 1);

		notes.current.children.forEach((note, i) => {
			const life = (time * 0.45 + i / 3) % 1;
			// Grown and shrunk rather than faded, which would need its own material.
			note.scale.setScalar(Math.sin(life * Math.PI) * open);
			note.position.set(
				(i - 1) * 0.42 + Math.sin(life * 6 + i) * 0.07,
				0.55 + life * 0.75,
				0.05,
			);
		});
	});

	return (
		<Hover position={[1.72, 0.1, -3.7]} rotation={[0, -0.1, 0]}>
			<group ref={body}>
				<Solid>
					<mesh castShadow position={[0, CUP_HEIGHT + 0.05, 0]}>
						<torusGeometry args={[SPAN, 0.05, 14, 36, Math.PI]} />
						<meshStandardMaterial color={RED} roughness={0.5} />
					</mesh>
					<mesh
						position={[0, CUP_HEIGHT + 0.05, 0]}
						rotation={[0, 0, Math.PI * 0.3]}>
						<torusGeometry args={[SPAN - 0.025, 0.05, 12, 24, Math.PI * 0.4]} />
						<meshStandardMaterial color={INK} roughness={0.9} />
					</mesh>
					{[-1, 1].map((side) => (
						<group
							key={side}
							position={[side * SPAN, CUP_HEIGHT, 0]}
							rotation={[0, 0, Math.PI / 2]}>
							<mesh castShadow position={[0, -side * 0.035, 0]}>
								<cylinderGeometry args={[0.22, 0.22, 0.09, 28]} />
								<meshStandardMaterial color={BRIGHT_RED} roughness={0.5} />
							</mesh>
							<mesh position={[0, -side * 0.085, 0]}>
								<cylinderGeometry args={[0.12, 0.12, 0.03, 24]} />
								<meshStandardMaterial color={BROWN} roughness={0.6} />
							</mesh>
							<mesh castShadow position={[0, side * 0.05, 0]}>
								<cylinderGeometry args={[0.19, 0.19, 0.09, 28]} />
								<meshStandardMaterial color={INK} roughness={0.95} />
							</mesh>
						</group>
					))}
				</Solid>
			</group>
			<group ref={notes}>
				{[0, 1, 2].map((i) => (
					<group key={i} scale={0}>
						<Note />
					</group>
				))}
			</group>
		</Hover>
	);
};

export default Headphones;
