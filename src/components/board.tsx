import { useContext, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { GameContext } from "@/context/gameContext";

// Preload the board texture
useTexture.preload("/textures/boardTop.webp");

/**
 * The artwork is exported much darker than it was drawn. Lifting it here keeps
 * the lights at honest levels, so the character standing on it isn't bleached.
 */
const ART_BRIGHTNESS = new THREE.Color().setScalar(2.5);

const SIDES = [0, 1, 3, 4, 5];

const Board = () => {
	const setLoadingTextures = useContext(GameContext)?.setLoadingTextures;
	const art = useTexture("/textures/boardTop.webp", (texture) => {
		// The far tiles are seen at a shallow angle, where this keeps them sharp.
		texture.anisotropy = 8;
	});

	// Suspended until the texture is in, so mounting means it has loaded.
	useEffect(() => setLoadingTextures?.(false), [setLoadingTextures]);

	return (
		<mesh receiveShadow castShadow>
			<boxGeometry args={[9, 0.2, 9]} />
			{SIDES.map((side) => (
				<meshStandardMaterial
					key={side}
					attach={`material-${side}`}
					color="#a9552a"
					roughness={0.8}
				/>
			))}
			<meshStandardMaterial
				attach="material-2"
				map={art}
				color={ART_BRIGHTNESS}
				roughness={0.9}
			/>
		</mesh>
	);
};

export default Board;
