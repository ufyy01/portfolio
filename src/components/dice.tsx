import { useTexture } from "@react-three/drei";
import { useContext, useRef, useState, useEffect, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GameContext } from "@/context/gameContext";
import { animated as a, useSpring } from "@react-spring/three";
import { sfx } from "@/lib/sfx";
import { countRoll } from "@/lib/journey";
import { hitBoard } from "@/lib/impact";
import DustPuff, { type DustPuffHandle } from "./dustPuff";

// Preload dice textures once at module load
const DICE_TEXTURES = [
	"/textures/dice-1.webp", // left face (1)
	"/textures/dice-6.webp", // right face (6)
	"/textures/dice-4.webp", // Top face (4)
	"/textures/dice-3.webp", // Bottom face (3)
	"/textures/dice-5.webp", // Front face (5)
	"/textures/dice-2.webp", // Back face (2)
];

// Drei helper: warm the cache so they're ready before the component mounts
useTexture.preload(DICE_TEXTURES);

/**
 * Seconds the die spends in the air. Shared with the roll sound, which is
 * stretched to match — change this and the clatter follows.
 */
const ROLL_DURATION = 1.25;

const HALF = 0.35;
const BOARD_TOP = 0.1;

/** Each bounce of a roll: when it runs, as a share of the whole, and how high. */
const HOPS = [
	{ from: 0, to: 0.5, height: 1.5 },
	{ from: 0.5, to: 0.79, height: 0.5 },
	{ from: 0.79, to: 0.95, height: 0.13 },
];

/** Which way up the die ends for each entry in DICE_TEXTURES. */
const FACE_UP = [
	new THREE.Euler(0, 0, -Math.PI / 2), // Right
	new THREE.Euler(0, 0, Math.PI / 2), // Left
	new THREE.Euler(0, 0, 0), // Top
	new THREE.Euler(Math.PI, 0, 0), // Bottom
	new THREE.Euler(-Math.PI / 2, 0, 0), // Front
	new THREE.Euler(Math.PI / 2, 0, 0), // Back
].map((euler) => new THREE.Quaternion().setFromEuler(euler));

const DICE_NUMBER = [6, 1, 4, 3, 5, 2];

type Throw = {
	age: number;
	face: number;
	hops: number;
	from: THREE.Vector3;
	to: THREE.Vector3;
	/** The axis a die would really roll about, given the way it's travelling. */
	axis: THREE.Vector3;
};

const spin = new THREE.Quaternion();
const turned = new THREE.Matrix4();

/** How far the die's middle is above whatever corner is lowest. */
function clearance(rotation: THREE.Quaternion) {
	const m = turned.makeRotationFromQuaternion(rotation).elements;
	return HALF * (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9]));
}

const Dice = () => {
	const gameContext = useContext(GameContext);

	const setDiceFace = gameContext?.setDiceFace;
	// const diceVisible = gameContext?.diceVisible;
	const isWalking = gameContext?.isWalking;
	const setLoadingTextures = gameContext?.setLoadingTextures;
	const boardName = gameContext?.boardName;

	const [texturesLoaded, setTexturesLoaded] = useState(false);
	const textures = useTexture(DICE_TEXTURES, () => setTexturesLoaded(true));

	const ref = useRef<THREE.Mesh>(null!);
	const dust = useRef<DustPuffHandle>(null);
	const throwRef = useRef<Throw | null>(null);
	const lastFace = useRef(0);

	// delay hiding the dice when walking starts, show immediately when walking stops
	useEffect(() => {
		if (!ref.current) return;
		let timer: NodeJS.Timeout;
		if (isWalking || boardName === "special" || boardName === "gameOver") {
			// hide dice after 500ms when walking begins
			timer = setTimeout(() => {
				ref.current!.visible = false;
			}, 500);
		} else {
			// immediately show dice when walking stops
			ref.current.visible = true;
		}
		return () => {
			clearTimeout(timer);
		};
	}, [isWalking, boardName]);

	// Animate dice opacity for smooth appearance/disappearance
	const { opacity } = useSpring<{ opacity: number }>({
		opacity: isWalking ? 0 : 1,
		config: { duration: 500 },
	});
	const [isRotating, setIsRotating] = useState(false);
	// Shake restraint configuration
	const ABS_THRESHOLD = 18; // absolute g-force magnitude threshold
	const DELTA_THRESHOLD = 6; // change vs EMA required to count as a peak
	const MIN_PEAK_INTERVAL = 300; // ms between peaks (ignore micro jitter)
	const PEAK_WINDOW = 800; // ms window to collect required peaks
	const REQUIRED_PEAKS = 2; // need at least 2 peaks within window
	const GRACE_PERIOD = 1500; // ms to ignore shakes after a roll

	// State for peak/EMA logic
	const emaRef = useRef(0);
	const peakCountRef = useRef(0);
	const lastPeakTimeRef = useRef(0);
	const windowStartRef = useRef(0);
	const ignoreUntilRef = useRef(0);

	const handleRotation = useCallback(() => {
		if (isRotating || isWalking) return;

		setIsRotating(true);
		countRoll();
		// The die is in the air, so there is no face — and clearing it is what makes
		// the next landing register. The move effect keys on this value, so rolling
		// the same number twice in a row set state React considered unchanged, the
		// effect never re-ran, and the roll silently did nothing. With the weighting
		// below favouring two faces, that was landing on roughly 4 rolls in 10.
		setDiceFace?.(null);
		// The clatter is stretched to the tumble, so it finishes on the landing
		// rather than half a second before it.
		sfx.play("roll", ROLL_DURATION);
		// Weighted random selection to reduce probability of faces 0, 2, 3, and 4
		const weightedFaces = [1, 5, 1, 5, 1, 5, 0, 2, 3, 4]; // Left and Back weighted heavily
		const weights = [6, 6, 6, 6, 6, 6, 1, 1, 1, 1]; // Rare for Right, Top, Bottom, Front
		const totalWeight = weights.reduce((a, b) => a + b, 0);
		const rand = Math.floor(Math.random() * totalWeight);
		let cumulative = 0;
		let newFace = 0;
		for (let i = 0; i < weights.length; i++) {
			cumulative += weights[i];
			if (rand < cumulative) {
				newFace = weightedFaces[i];
				break;
			}
		}
		// Prevent repeating the same face as last shown
		if (newFace === lastFace.current) newFace = (newFace + 1) % 6;
		lastFace.current = newFace;

		const r = 0.8 + Math.random() * 0.4;
		const theta = Math.random() * Math.PI * 2;
		const from = ref.current.position.clone();
		const to = new THREE.Vector3(Math.cos(theta) * r, 0, Math.sin(theta) * r);
		// Tilted a little, so it tumbles rather than wheels along.
		const axis = new THREE.Vector3(to.z - from.z, 0.35, from.x - to.x);
		throwRef.current = {
			age: 0,
			face: newFace,
			hops: 0,
			from,
			to,
			axis: axis.normalize(),
		};
	}, [isRotating, isWalking, setDiceFace]);

	useEffect(() => {
		function handleMotion(event: DeviceMotionEvent) {
			const now = Date.now();
			if (now < ignoreUntilRef.current) return; // grace period after a roll

			// Prefer acceleration without gravity; fallback to including gravity if null
			const acc =
				event.acceleration &&
				(event.acceleration.x != null ||
					event.acceleration.y != null ||
					event.acceleration.z != null)
					? event.acceleration
					: event.accelerationIncludingGravity;
			if (!acc) return;

			const x = acc.x ?? 0;
			const y = acc.y ?? 0;
			const z = acc.z ?? 0;
			const magnitude = Math.sqrt(x * x + y * y + z * z);

			// initialize or update exponential moving average
			if (emaRef.current === 0) {
				emaRef.current = magnitude;
			} else {
				const alpha = 0.1; // smoothness
				emaRef.current = alpha * magnitude + (1 - alpha) * emaRef.current;
			}
			const delta = Math.abs(magnitude - emaRef.current);

			// Peak detection with hysteresis and minimum interval
			if (
				magnitude > ABS_THRESHOLD &&
				delta > DELTA_THRESHOLD &&
				now - lastPeakTimeRef.current > MIN_PEAK_INTERVAL
			) {
				lastPeakTimeRef.current = now;

				// start or continue the window
				if (
					windowStartRef.current === 0 ||
					now - windowStartRef.current > PEAK_WINDOW
				) {
					windowStartRef.current = now;
					peakCountRef.current = 1;
				} else {
					peakCountRef.current += 1;
				}

				// require multiple peaks to roll
				if (peakCountRef.current >= REQUIRED_PEAKS) {
					peakCountRef.current = 0;
					windowStartRef.current = 0;
					// avoid back-to-back triggers
					ignoreUntilRef.current = now + GRACE_PERIOD;
					handleRotation();
				}
			}
		}

		window.addEventListener("devicemotion", handleMotion, { passive: true });

		return () => {
			window.removeEventListener("devicemotion", handleMotion);
		};
	}, [isRotating, isWalking, handleRotation]);

	useFrame((_state, delta) => {
		// Shadows can't fade, so it waits until there is a die to cast one.
		if (ref.current) ref.current.castShadow = opacity.get() > 0.6;
		const roll = throwRef.current;
		if (!roll) return;

		roll.age += delta;
		const t = Math.min(1, roll.age / ROLL_DURATION);
		const eased = 1 - (1 - t) ** 2;
		const die = ref.current;

		// Worked backwards from the face it has to land on, so it arrives there
		// turning ever slower instead of being snapped round at the end.
		spin.setFromAxisAngle(roll.axis, -((1 - eased) ** 1.4) * Math.PI * 5);
		die.quaternion.copy(FACE_UP[roll.face]).premultiply(spin);

		const hop = HOPS.find(({ to }) => t < to);
		const along = hop ? (t - hop.from) / (hop.to - hop.from) : 0;
		const height = hop ? hop.height * 4 * along * (1 - along) : 0;
		die.position.set(
			THREE.MathUtils.lerp(roll.from.x, roll.to.x, eased),
			BOARD_TOP + clearance(die.quaternion) + height,
			THREE.MathUtils.lerp(roll.from.z, roll.to.z, eased),
		);

		const landed = HOPS.filter(({ to }) => t >= to).length;
		if (landed > roll.hops) {
			roll.hops = landed;
			const strength = [1, 0.5, 0.2][landed - 1];
			hitBoard(strength);
			if (landed < 3) dust.current?.puff(die.position.x, die.position.z, strength);
		}

		if (t === 1) {
			throwRef.current = null;
			setIsRotating(false);
			setDiceFace?.(DICE_NUMBER[roll.face]);
		}
	});

	if (!texturesLoaded) {
		if (setLoadingTextures) {
			setLoadingTextures(true);
		}
		return null;
	} else {
		if (setLoadingTextures) {
			setLoadingTextures(false);
		}
	}

	return (
		<>
			<a.mesh
				ref={ref}
				position={[0, BOARD_TOP + HALF, 0]}
				castShadow
				onClick={() => {
					handleRotation();
				}}
				material-opacity={opacity}>
				<boxGeometry args={[0.7, 0.7, 0.7]} />
				{textures.map((texture, index) => (
					// @ts-expect-error: suppress deep type instantiation error
					<a.meshStandardMaterial
						key={index}
						attach={`material-${index}`}
						map={texture}
						opacity={opacity}
						transparent
					/>
				))}
			</a.mesh>
			<DustPuff ref={dust} />
		</>
	);
};

export default Dice;
