import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PUFFS = 14;
const SECONDS = 0.6;

export type DustPuffHandle = {
	puff: (x: number, z: number, strength: number) => void;
};

/** A ring of dust kicked out from where something hit the board. */
const DustPuff = ({ ref }: { ref: Ref<DustPuffHandle> }) => {
	const group = useRef<THREE.Group>(null);
	// One material between them, so one number fades the lot.
	const [material] = useState(
		() =>
			new THREE.MeshBasicMaterial({
				color: "#fff4e6",
				transparent: true,
				depthWrite: false,
			}),
	);
	const state = useRef({ age: SECONDS, strength: 0 });

	useImperativeHandle(ref, () => ({
		puff(x, z, strength) {
			group.current?.position.set(x, 0.12, z);
			state.current = { age: 0, strength };
		},
	}));

	useFrame((_, delta) => {
		if (!group.current) return;
		const { age, strength } = state.current;
		group.current.visible = age < SECONDS;
		if (age >= SECONDS) return;
		state.current.age = age + delta;

		const t = Math.min(1, age / SECONDS);
		const out = 1 - (1 - t) ** 3;
		material.opacity = 0.32 * (1 - t);
		group.current.children.forEach((puff, i) => {
			// Uneven on purpose: evenly spaced and sized, it reads as a ring of beads.
			const angle = (i / PUFFS) * Math.PI * 2 + Math.sin(i * 7.3) * 0.25;
			const reach = 0.3 + out * (0.4 + (i % 3) * 0.16) * strength;
			puff.position.set(
				Math.cos(angle) * reach,
				0.05 + out * 0.16 * strength,
				Math.sin(angle) * reach,
			);
			const size = (0.08 + out * 0.13) * (0.7 + ((i * 5) % 7) * 0.09);
			puff.scale.setScalar(size * strength);
		});
	});

	return (
		<group ref={group} visible={false}>
			{Array.from({ length: PUFFS }, (_, i) => (
				<mesh key={i}>
					<sphereGeometry args={[1, 10, 8]} />
					<primitive object={material} attach="material" />
				</mesh>
			))}
		</group>
	);
};

export default DustPuff;
