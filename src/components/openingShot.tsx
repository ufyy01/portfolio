import { useContext, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { GameContext } from "@/context/gameContext";
import { routeForPath } from "@/lib/boardRoutes";
import { usePrefersReducedMotion } from "@/lib/useMoble";

const SECONDS = 2.8;
/** Direct links start on a tile, so they get a shorter move, in towards it. */
const LINK_SECONDS = 2;

/**
 * Swings the camera in over the board as the intro clears, ending exactly where
 * the view normally starts. A link to a tile closes in on it instead, to about
 * where a walk there would have left the camera. Anything the visitor does takes
 * over at once.
 */
const OpeningShot = () => {
	const gameContext = useContext(GameContext);
	const isWalking = gameContext?.isWalking ?? false;
	const sceneReady = gameContext?.sceneReady ?? false;
	const get = useThree((state) => state.get);
	const reducedMotion = usePrefersReducedMotion();
	const tween = useRef<gsap.core.Tween | null>(null);

	useEffect(() => {
		if (!sceneReady || reducedMotion) return;
		const linked = Boolean(routeForPath(window.location.pathname));

		const { camera, gl } = get();
		const usual = new THREE.Spherical().setFromVector3(camera.position);
		const start = linked
			? usual
			: {
					radius: Math.min(39, usual.radius * 1.6),
					phi: Math.PI / 4,
					theta: usual.theta + Math.PI / 3,
				};
		const end = linked
			? { radius: usual.radius * 0.56, phi: Math.PI / 3.4, theta: -0.35 }
			: usual;
		const shot = { radius: start.radius, phi: start.phi, theta: start.theta };
		const place = () => {
			camera.position.setFromSphericalCoords(shot.radius, shot.phi, shot.theta);
		};
		place();
		tween.current = gsap.to(shot, {
			radius: end.radius,
			phi: end.phi,
			theta: end.theta,
			duration: linked ? LINK_SECONDS : SECONDS,
			ease: "power2.inOut",
			onUpdate: place,
		});

		const stop = () => tween.current?.kill();
		const canvas = gl.domElement;
		canvas.addEventListener("wheel", stop, { passive: true });
		canvas.addEventListener("pointerdown", stop);
		return () => {
			stop();
			canvas.removeEventListener("wheel", stop);
			canvas.removeEventListener("pointerdown", stop);
		};
	}, [sceneReady, reducedMotion, get]);

	useEffect(() => {
		if (isWalking) tween.current?.kill();
	}, [isWalking]);

	return null;
};

export default OpeningShot;
