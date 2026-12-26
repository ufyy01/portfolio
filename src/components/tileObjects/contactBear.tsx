import { useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BRIGHT_RED, CREAM as FUR, DARK_RED, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

/**
 * The bear from the Contact tile's drawing, in its envelope. Shut until the
 * character lands there; then the flap lifts and the bear comes up to look.
 *
 * Built from primitives rather than a model file, so it costs no download.
 */
const WIDTH = 1;
const HEIGHT = 0.64;
const DEPTH = 0.3;

const Bear = () => (
	<Solid>
		<mesh castShadow scale={[1.08, 0.92, 0.95]}>
			<sphereGeometry args={[0.25, 28, 20]} />
			<meshStandardMaterial color={FUR} roughness={0.9} />
		</mesh>
		{[-1, 1].map((side) => (
			<group key={side}>
				<mesh castShadow position={[side * 0.19, 0.19, 0]}>
					<sphereGeometry args={[0.085, 18, 14]} />
					<meshStandardMaterial color={FUR} roughness={0.9} />
				</mesh>
				<mesh position={[side * 0.19, 0.19, 0.05]}>
					<sphereGeometry args={[0.05, 14, 10]} />
					<meshStandardMaterial color="#f2a7b5" roughness={0.9} />
				</mesh>
				<mesh position={[side * 0.095, 0.03, 0.22]}>
					<sphereGeometry args={[0.027, 12, 10]} />
					<meshStandardMaterial color={INK} roughness={0.3} />
				</mesh>
				<mesh position={[side * 0.165, -0.045, 0.19]} scale={[1, 0.65, 0.4]}>
					<sphereGeometry args={[0.04, 12, 10]} />
					<meshStandardMaterial color="#f7b3bf" roughness={1} />
				</mesh>
				{/* Paws, resting on the edge of the envelope. */}
				<mesh castShadow position={[side * 0.24, -0.25, 0.17]}>
					<sphereGeometry args={[0.075, 16, 12]} />
					<meshStandardMaterial color={FUR} roughness={0.9} />
				</mesh>
			</group>
		))}
		<mesh position={[0, -0.03, 0.235]} scale={[1.3, 0.9, 0.8]}>
			<sphereGeometry args={[0.026, 12, 10]} />
			<meshStandardMaterial color={INK} roughness={0.3} />
		</mesh>
	</Solid>
);

const ContactBear = () => {
	const lid = useRef<THREE.Group>(null);
	const flap = useRef<THREE.Group>(null);
	const bear = useRef<THREE.Group>(null);

	const triangle = useMemo(() => {
		const shape = new THREE.Shape();
		shape.moveTo(-WIDTH / 2, 0);
		shape.lineTo(WIDTH / 2, 0);
		shape.lineTo(0, -HEIGHT * 0.62);
		shape.closePath();
		return new THREE.ExtrudeGeometry(shape, {
			depth: 0.02,
			bevelEnabled: true,
			bevelSize: 0.012,
			bevelThickness: 0.008,
			bevelSegments: 2,
		});
	}, []);

	useTileVisit("contact", (open, time) => {
		if (!lid.current || !flap.current || !bear.current) return;
		// The flap leads and the bear follows, or it would come up through it.
		const lift = THREE.MathUtils.smoothstep(open, 0, 0.55);
		const rise = THREE.MathUtils.smoothstep(open, 0.4, 1);
		// Hinged at the back and straightening as it goes, so it ends up standing
		// behind the bear rather than across its face.
		lid.current.rotation.x = -lift * 1.9;
		flap.current.rotation.x = (-lift * Math.PI) / 2;
		bear.current.visible = rise > 0.01;
		bear.current.position.y =
			HEIGHT * (0.45 + rise * 0.8) +
			Math.sin(time * 2.4) * 0.015 * rise;
		bear.current.rotation.z = Math.sin(time * 1.7) * 0.1 * rise;
	});

	return (
		// On the drawing, to the side of where the character stops.
		<Hover position={[-1.7, 0.1, -3.7]} rotation={[0, 0.12, 0]}>
			{/* Front and back with a gap between, for the bear to come up through. */}
			<Solid>
				<RoundedBox
					args={[WIDTH, HEIGHT, 0.05]}
					radius={0.024}
					position={[0, HEIGHT / 2, DEPTH / 2]}
					castShadow
					receiveShadow>
					<meshStandardMaterial color={RED} roughness={0.65} />
				</RoundedBox>
				<RoundedBox
					args={[WIDTH, HEIGHT, 0.05]}
					radius={0.024}
					position={[0, HEIGHT / 2, -DEPTH / 2]}
					castShadow>
					<meshStandardMaterial color={DARK_RED} roughness={0.7} />
				</RoundedBox>
				{[-1, 1].map((side) => (
					<mesh
						key={side}
						position={[side * (WIDTH / 2 - 0.02), HEIGHT / 2, 0]}
						castShadow>
						<boxGeometry args={[0.04, HEIGHT * 0.97, DEPTH]} />
						<meshStandardMaterial color={DARK_RED} roughness={0.7} />
					</mesh>
				))}
			</Solid>
			<group ref={lid} position={[0, HEIGHT + 0.012, -DEPTH / 2 - 0.02]}>
				<mesh position={[0, 0, DEPTH / 2 + 0.025]} castShadow>
					<boxGeometry args={[WIDTH, 0.024, DEPTH + 0.05]} />
					<meshStandardMaterial color={BRIGHT_RED} roughness={0.6} />
				</mesh>
				<group ref={flap} position={[0, 0, DEPTH + 0.05]}>
					<mesh geometry={triangle} castShadow>
						<meshStandardMaterial color={BRIGHT_RED} roughness={0.6} />
					</mesh>
				</group>
			</group>
			<group ref={bear}>
				<Bear />
			</group>
		</Hover>
	);
};

export default ContactBear;
