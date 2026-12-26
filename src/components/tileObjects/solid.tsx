import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Draws everything inside it as a single mesh.
 *
 * The tile objects are built from dozens of little shapes, and drawing each one
 * separately, then again for its shadow, cost enough to make the walk stutter.
 * Wrap parts that never move against each other; anything animated on its own
 * needs its own Solid, and Solids can't be nested.
 */
const Solid = ({ children }: { children: ReactNode }) => {
	const parts = useRef<THREE.Group>(null);
	const merged = useRef<THREE.Mesh>(null);

	useLayoutEffect(() => {
		const group = parts.current;
		const mesh = merged.current;
		if (!group || !mesh) return;

		// Worked up from each part to this group, not back from world positions:
		// something shrunk to nothing, like the music notes, can't be undone.
		const placeInGroup = (part: THREE.Object3D) => {
			const matrix = new THREE.Matrix4();
			for (let at = part; at !== group; at = at.parent!) {
				at.updateMatrix();
				matrix.premultiply(at.matrix);
			}
			return matrix;
		};
		const pieces: THREE.BufferGeometry[] = [];
		let roughness = 0;
		group.traverse((part) => {
			if (!(part instanceof THREE.Mesh)) return;
			const material = part.material as THREE.MeshStandardMaterial;
			const source = part.geometry as THREE.BufferGeometry;
			const piece = source.index ? source.toNonIndexed() : source.clone();
			for (const name of Object.keys(piece.attributes)) {
				if (name !== "position" && name !== "normal") piece.deleteAttribute(name);
			}
			piece.clearGroups();
			piece.applyMatrix4(placeInGroup(part));
			const count = piece.attributes.position.count;
			const colours = new Float32Array(count * 3);
			for (let i = 0; i < count; i++) material.color.toArray(colours, i * 3);
			piece.setAttribute("color", new THREE.BufferAttribute(colours, 3));
			pieces.push(piece);
			roughness += material.roughness;
		});

		const geometry = mergeGeometries(pieces);
		const material = new THREE.MeshStandardMaterial({
			vertexColors: true,
			roughness: roughness / pieces.length,
		});
		pieces.forEach((piece) => piece.dispose());
		mesh.geometry = geometry;
		mesh.material = material;
		mesh.visible = true;
		group.visible = false;
		return () => {
			geometry.dispose();
			material.dispose();
			mesh.visible = false;
			group.visible = true;
		};
	}, []);

	return (
		<>
			<group ref={parts}>{children}</group>
			<mesh ref={merged} visible={false} castShadow receiveShadow />
		</>
	);
};

export default Solid;
