import { useEffect, type RefObject } from "react";
import type * as THREE from "three";
import gsap from "gsap";

interface WalkCameraOptions {
	animation: string;
	camera: THREE.Camera;
	meshRef: RefObject<THREE.Object3D>;
	targetPos: RefObject<THREE.Vector3>;
	boardPositionRef: RefObject<number | "default">;
	origCamPos: RefObject<THREE.Vector3>;
}

/** Pulls the camera in behind the character a second into a walk. */
export function useWalkCamera({
	animation,
	camera,
	meshRef,
	targetPos,
	boardPositionRef,
	origCamPos,
}: WalkCameraOptions) {
	useEffect(() => {
		if (!camera) return;
		gsap.killTweensOf(camera.position);
		let timer: NodeJS.Timeout;
		if (animation === "Walk") {
			timer = setTimeout(() => {
				// --- Patch: Reset camera if at position 0 or 12 ---
				const resetCameraPositions = [0, 12];
				if (resetCameraPositions.includes(boardPositionRef.current as number)) {
					gsap.to(camera.position, {
						x: origCamPos.current.x,
						y: origCamPos.current.y,
						z: origCamPos.current.z,
						duration: 1.5,
						ease: "power2.inOut",
						onUpdate: () => {
							if (meshRef.current) {
								const modelPos = meshRef.current.position.clone();
								camera.lookAt(modelPos.x, modelPos.y + 0.5, modelPos.z);
							}
						},
					});
					return;
				}

				if (boardPositionRef.current === 12) return;

				const isTile10 = boardPositionRef.current === 10;
				// --- Reduced zoom logic for positions 6, 7, 8, 9, and special for tile 10 ---
				const reducedZoom = [6, 7, 8, 9].includes(
					boardPositionRef.current as number
				);
				const zoomZ = isTile10 ? 2 : reducedZoom ? -2 : 4;
				const zoomX = isTile10 ? 1.5 : 2.5;
				const modelPos = meshRef.current!.position;
				const adjustedZoomX = Math.abs(zoomX);

				const distanceToTarget = meshRef.current!.position.distanceTo(
					targetPos.current
				);
				if (distanceToTarget < 0.5) return;

				// Camera zoom/position logic with dynamic Y offset based on model's vertical center
				const yOffset = (camera.position.z - modelPos.z) * 0.3 + modelPos.y;

				gsap.to(camera.position, {
					x: modelPos.x + adjustedZoomX,
					y: yOffset,
					z: modelPos.z + zoomZ,
					duration: isTile10 ? 1.8 : 1.5,
					ease: isTile10 ? "power3.out" : "power2.inOut",
					overwrite: "auto",
					onUpdate: () => {
						if (meshRef.current) {
							const modelPos = meshRef.current.position.clone();
							camera.lookAt(modelPos.x, modelPos.y + 0.5, modelPos.z);
						}
						// camera.updateProjectionMatrix();
					},
				});
			}, 1000);
		}
		return () => {
			clearTimeout(timer);
		};
	}, [animation, camera, meshRef, targetPos, boardPositionRef, origCamPos]);
}
