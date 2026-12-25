import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { setSnapshotTaker } from "@/lib/sceneSnapshot";

/**
 * Photographs the board from a fixed spot, wherever the visitor's own view has
 * wandered to. The size change, both renders and the copy happen in one
 * synchronous step, so nothing of it reaches the screen.
 */
const SnapshotCamera = () => {
	const get = useThree((state) => state.get);

	useEffect(() => {
		setSnapshotTaker((width, height) => {
			const { gl, scene, camera } = get();
			const photo = document.createElement("canvas");
			photo.width = width;
			photo.height = height;
			const ctx = photo.getContext("2d");
			if (!ctx) return null;

			const lens = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
			lens.position.set(-2.6, 5.5, 11.4);
			lens.lookAt(-2.3, 0.7, 1.8);

			const size = gl.getSize(new THREE.Vector2());
			const ratio = gl.getPixelRatio();
			try {
				gl.setPixelRatio(1);
				gl.setSize(width, height, false);
				gl.render(scene, lens);
				ctx.drawImage(gl.domElement, 0, 0, width, height);
				return photo;
			} finally {
				gl.setPixelRatio(ratio);
				gl.setSize(size.x, size.y, false);
				gl.render(scene, camera);
			}
		});
		return () => setSnapshotTaker(null);
	}, [get]);

	return null;
};

export default SnapshotCamera;
