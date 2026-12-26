import { useMemo, useRef } from "react";
import * as THREE from "three";
import { BROWN, CREAM, INK, RED } from "@/lib/tileColours";
import { useTileVisit } from "@/lib/useTileVisit";
import Hover from "./hover";
import Solid from "./solid";

/** The map pin: one turn on arrival, then hopping on the spot. */
const AboutPin = () => {
	const pin = useRef<THREE.Group>(null);

	const [body, hook] = useMemo(() => {
		// Half the outline of a pin, point first, spun round into a solid.
		const outline = [
			[0, 0],
			[0.05, 0.08],
			[0.14, 0.26],
			[0.24, 0.45],
			[0.285, 0.6],
			[0.27, 0.74],
			[0.19, 0.86],
			[0.09, 0.91],
			[0, 0.92],
		].map(([x, y]) => new THREE.Vector2(x, y));
		const curve = new THREE.CatmullRomCurve3(
			[
				[-0.075, 0.05],
				[-0.045, 0.105],
				[0.02, 0.115],
				[0.07, 0.07],
				[0.05, 0.015],
				[0.005, -0.02],
				[0, -0.06],
			].map(([x, y]) => new THREE.Vector3(x, y, 0)),
		);
		return [
			new THREE.LatheGeometry(outline, 32),
			new THREE.TubeGeometry(curve, 28, 0.02, 8),
		];
	}, []);

	useTileVisit("about", (open, time) => {
		if (!pin.current) return;
		const hop = Math.abs(Math.sin(time * 4)) * open;
		pin.current.position.y = 0.05 + hop * 0.28;
		pin.current.rotation.y = open * Math.PI * 2;
		// Squashes a touch as it touches down.
		const squash = 1 - (open - hop) * 0.08;
		pin.current.scale.set(2 - squash, squash, 2 - squash);
	});

	return (
		<Hover position={[2.0, 0.1, 2.66]}>
			<mesh position={[0, 0.02, 0]} receiveShadow>
				<cylinderGeometry args={[0.24, 0.27, 0.04, 32]} />
				<meshStandardMaterial color={BROWN} roughness={0.8} />
			</mesh>
			<group ref={pin} position={[0, 0.05, 0]}>
				<Solid>
					<mesh geometry={body} castShadow>
						<meshStandardMaterial color={RED} roughness={0.45} />
					</mesh>
					{/* Tipped back, since the camera is always looking down at it. */}
					<group position={[0, 0.62, 0]} rotation={[-0.3, 0, 0]}>
						<mesh position={[0, 0, 0.265]} rotation={[Math.PI / 2, 0, 0]}>
							<cylinderGeometry args={[0.2, 0.2, 0.08, 32]} />
							<meshStandardMaterial color={CREAM} roughness={0.8} />
						</mesh>
						<mesh geometry={hook} position={[0, 0.01, 0.31]}>
							<meshStandardMaterial color={INK} />
						</mesh>
						<mesh position={[0, -0.105, 0.31]}>
							<sphereGeometry args={[0.025, 12, 10]} />
							<meshStandardMaterial color={INK} />
						</mesh>
					</group>
				</Solid>
			</group>
		</Hover>
	);
};

export default AboutPin;
