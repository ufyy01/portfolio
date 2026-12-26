// --- External libraries ---
import * as THREE from "three";
import gsap from "gsap";
import {
	useContext,
	useEffect,
	useRef,
	useState,
	useMemo,
	Suspense,
} from "react";

// --- Drei / R3F ---
import { useFrame, useThree } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";

// --- Internal components ---
import VisitorFigure from "./visitorFigure";
import ExtraAnimations from "./extraAnimations";

// --- Context ---
import { GameContext } from "@/context/gameContext";
import { sfx } from "@/lib/sfx";
import { countSetback } from "@/lib/journey";
import { buildClockwisePath, meshPosition } from "@/lib/boardPath";
import { useCrossfade, WALK_SPEED } from "@/lib/useCrossfade";
import { useWalkCamera } from "@/lib/useWalkCamera";

/** How briskly she turns to face a new way; higher is quicker. */
const TURN_RATE = 9;

const Model = () => {
	// --- Context and state ---
	const gameContext = useContext(GameContext);
	const diceFace = gameContext?.diceFace;
	const boardPosition = gameContext?.boardPosition;
	const setBoardPosition = gameContext?.setBoardPosition as React.Dispatch<
		React.SetStateAction<number>
	>;

	const setBoardName = gameContext?.setBoardName;
	const setIsWalking = gameContext?.setIsWalking;
	const visitorType = gameContext?.visitorType;

	const setDiceMoreThanEnd = gameContext?.setDiceMoreThanEnd;

	// --- Refs ---
	const meshRef = useRef<THREE.Object3D>(new THREE.Object3D());
	const lastBoardPositionRef = useRef<number | null>(null);
	const prevBoardPosition = useRef<number | null>(null);
	const boardPositionRef = useRef<number | "default">(
		boardPosition ?? "default"
	);
	const boardNameSetRef = useRef(false);
	const prevActionRef = useRef<string>("Idle");
	const waveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const waveCycleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const arrivalTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const targetPos = useRef(new THREE.Vector3());
	const isMovingRef = useRef(false);
	const hasArrivedRef = useRef(false);
	/** Which way she should face. She turns towards it rather than snapping. */
	const facingRef = useRef(0);
	// --- Move path for sequential ring traversal ---
	const movePathRef = useRef<number[] | null>(null);
	const returnRotationRef = useRef<number | null>(null);
	const mountedRef = useRef(false);
	// --- Section jump destination tracking ---
	const sectionDestRef = useRef<number | null>(null);

	// --- Camera ---
	// --- Return path for hugging the outer ring ---
	const returnPathRef = useRef<number[] | null>(null);
	const { camera } = useThree();
	const origCamPos = useRef(camera.position.clone());
	origCamPos.current.z *= 1;
	origCamPos.current.x *= 1;

	// --- Animation/model state ---
	const [animation, setAnimation] = useState("Idle");

	// --- Animation loading ---
	// Only the two the character needs the moment it appears. The other seven are
	// fetched by ExtraAnimations once the board is up — see the note in that file.
	const { animations: idleAnimation } = useGLTF("/animations/idle.glb");
	const { animations: walkAnimation } = useGLTF("/animations/walk.glb");

	const [extraClips, setExtraClips] = useState<THREE.AnimationClip[]>([]);

	// --- useAnimations ---
	// Grows once, when the deferred clips land. useAnimations rebuilds its actions
	// on a new list, and the crossfade effect below re-runs with it.
	const clips = useMemo(
		() => [idleAnimation[0], walkAnimation[0], ...extraClips],
		[idleAnimation, walkAnimation, extraClips]
	);

	const { actions } = useAnimations(clips, meshRef);

	// --- Wave cycle: trigger wave after 5s of inactivity, then idle, repeat as long as not moving ---
	useEffect(() => {
		if (waveCycleTimeoutRef.current) {
			clearInterval(waveCycleTimeoutRef.current);
			waveCycleTimeoutRef.current = null;
		}

		let state: "wave" | "idle" = "idle";

		waveCycleTimeoutRef.current = setInterval(() => {
			if (!isMovingRef.current) {
				state = state === "idle" ? "wave" : "idle";
				setAnimation(state === "wave" ? "Wave" : "Idle");
			}
		}, 10000);

		return () => {
			if (waveCycleTimeoutRef.current) {
				clearInterval(waveCycleTimeoutRef.current);
				waveCycleTimeoutRef.current = null;
			}
		};
	}, [boardPosition]);

	// --- Camera follow logic (horizontal only, no zoom logic here) ---
	const smoothFollow = () => {
		if (!camera || !meshRef.current) return;
		// Smoothly follow the model while preserving current zoom and orientation
		const modelCenter = meshRef.current.position
			.clone()
			.add(new THREE.Vector3(0, 0.5, 0));
		const currentPos = camera.position.clone();
		const offset = currentPos.sub(modelCenter);
		const distance = offset.length();
		const dir = offset.normalize();
		const desiredPos = modelCenter.clone().add(dir.multiplyScalar(distance));
		camera.position.lerp(desiredPos, 0.1);
		camera.updateProjectionMatrix();
		camera.lookAt(modelCenter);
	};

	// --- Dice roll: advance boardPosition ---
	useEffect(() => {
		if (typeof diceFace !== "number" || !setBoardPosition) return;

		const prevNum =
			typeof boardPositionRef.current === "number"
				? boardPositionRef.current
				: 0;

		let targetNum: number;
		let path: number[] = [];

		if (prevNum === 13) {
			// Move 13 -> 0 first (does not consume a step), then walk from 0 up to diceFace
			// Example: diceFace=4 => path [0,1,2,3,4]
			targetNum = Math.min(12, Math.max(0, diceFace));
			path = [0];
			for (let pos = 1; pos <= targetNum; pos++) path.push(pos);
		} else {
			// Original ring logic + special case passthrough
			const rawNew = prevNum + diceFace;
			if (rawNew === 16) {
				targetNum = 13; // special tile
			} else {
				targetNum = rawNew > 12 ? prevNum : rawNew;
			}
			for (let pos = prevNum + 1; pos <= targetNum; pos++) path.push(pos);
		}

		// If target is same as current, do not move (show dice-more-than-end)
		if (targetNum === prevNum) {
			if (setDiceMoreThanEnd) setDiceMoreThanEnd(true);
			return;
		}

		// This roll is a real move, so any standing "you overshot" notice is stale.
		setDiceMoreThanEnd?.(false);

		movePathRef.current = path;
		const first = movePathRef.current.shift();
		if (typeof first !== "number") return;

		setBoardPosition(first);
		const { position: newPos } = meshPosition(first);
		targetPos.current.set(newPos.x, newPos.y, newPos.z);
		isMovingRef.current = true;
		setAnimation("Walk");
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [diceFace, setBoardPosition]);

	// --- Board movement: start move when boardPosition changes ---
	useEffect(() => {
		if (
			typeof boardPosition === "number" &&
			boardPosition !== lastBoardPositionRef.current
		) {
			// Do NOT clobber "prev" trackers before we possibly inject a multi-step path
			const prev = prevBoardPosition.current;
			boardPositionRef.current = boardPosition;
			boardNameSetRef.current = false;

			// The first roll walks from Start like any other, rather than being
			// mistaken for a deep link and set down on the next tile.
			if (!mountedRef.current && isMovingRef.current) {
				mountedRef.current = true;
				lastBoardPositionRef.current = 0;
			}

			// Run only once on first ever render
			if (!mountedRef.current) {
				const { position } = meshPosition(boardPosition);
				targetPos.current.set(position.x, position.y, position.z);
				// Stand there, rather than only aiming there. The figure is mounted at
				// the start tile, so a deep link that opens on Skills used to set the
				// destination and leave her standing on Start. Nothing is on screen yet
				// at this point, so there is no jump to see.
				meshRef.current!.position.set(position.x, position.y, position.z);
				lastBoardPositionRef.current = boardPosition;
				// Set initial rotation for first move
				if ([1, 2, 3].includes(boardPosition)) {
					meshRef.current!.rotation.y = Math.PI / 2;
				} else if ([4, 5, 6, 13].includes(boardPosition)) {
					meshRef.current!.rotation.y = Math.PI;
				} else if ([7, 8, 9].includes(boardPosition)) {
					meshRef.current!.rotation.y = -Math.PI / 2;
				} else {
					meshRef.current!.rotation.y = 0;
				}
				facingRef.current = meshRef.current!.rotation.y;
				mountedRef.current = true;
				return;
			}

			// --- If user clicked a section and changed boardPosition by more than one step,
			// build a clockwise path and traverse it step-by-step (prevents stopping before destination like 12→8) ---
			// Use the last ARRIVED tile as the true previous (more stable across injected steps)
			const prevNum =
				typeof lastBoardPositionRef.current === "number"
					? lastBoardPositionRef.current
					: typeof prev === "number"
					? prev
					: 0;
			const newNum = boardPosition;
			const isSimpleStep =
				newNum === prevNum + 1 || (prevNum === 12 && newNum === 0); // wrap-around one step

			if (!movePathRef.current && !returnPathRef.current && !isSimpleStep) {
				// Clear any pending arrival timeouts so specials cannot interrupt section jumps
				if (arrivalTimeoutRef.current) {
					clearTimeout(arrivalTimeoutRef.current);
				}
				// Construct a path from prev → ... → newNum (clockwise around the ring)
				const fullPath = buildClockwisePath(prevNum, newNum);
				sectionDestRef.current = newNum;
				// We will start by moving to the *next* tile after prev
				const [, firstStep, ...rest] = fullPath;
				if (typeof firstStep === "number") {
					movePathRef.current = rest;
					setBoardPosition!(firstStep);
					const { position: nextPos } = meshPosition(firstStep);
					targetPos.current.set(nextPos.x, nextPos.y, nextPos.z);
					isMovingRef.current = true;
					setAnimation("Walk");
					setIsWalking?.(true);
					return; // we’ve initiated the step-by-step traversal
				}
			}

			// --- Return path override: control rotation for return path (defeated animation) ---
			if (
				returnPathRef.current &&
				returnPathRef.current.length >= 0 &&
				[4, 5, 6].includes(boardPosition) &&
				returnRotationRef.current !== null
			) {
				facingRef.current = returnRotationRef.current;
			} else if (
				returnPathRef.current &&
				returnPathRef.current.length >= 0 &&
				boardPosition === 3
			) {
				facingRef.current = returnRotationRef.current ?? Math.PI;
			} else if (
				returnPathRef.current &&
				returnPathRef.current.length >= 0 &&
				[0, 1, 2, 3].includes(boardPosition)
			) {
				facingRef.current = -Math.PI / 2;
			} else {
				isMovingRef.current = true;
				// update new target
				const { position } = meshPosition(boardPosition);
				targetPos.current.set(position.x, position.y, position.z);

				// --- NEW: face the actual movement direction based on delta between tiles ---
				const { position: prevPosObj } = meshPosition(prevNum);
				const dx = position.x - prevPosObj.x;
				const dz = position.z - prevPosObj.z;
				let rotY = facingRef.current;
				if (Math.abs(dx) > Math.abs(dz)) {
					rotY = dx > 0 ? Math.PI / 2 : -Math.PI / 2; // +x → right, -x → left
				} else if (Math.abs(dz) > 0) {
					// Flip Z-axis mapping to mirror former behavior on the right edge (3→6 should face downward)
					rotY = dz > 0 ? 0 : Math.PI; // +z → forward, -z → back (relative to model)
				}
				facingRef.current = rotY;

				setAnimation("Walk");
				setIsWalking?.(true);
				// Reset camera to front of model on new position (gentler for tile 10)
				if (meshRef.current) {
					const modelPos = meshRef.current.position.clone();
					if (boardPosition === 10) {
						gsap.to(camera.position, {
							x: modelPos.x + 1.0,
							y: modelPos.y + 1.2,
							z: modelPos.z + 2.5,
							duration: 1.6,
							ease: "power3.inOut",
							overwrite: "auto",
							onUpdate: () => {
								camera.lookAt(modelPos);
							},
						});
					} else {
						gsap.to(camera.position, {
							x: modelPos.x,
							y: modelPos.y + 1.5,
							z: modelPos.z + 5,
							duration: 1.5,
							ease: "power2.inOut",
							overwrite: "auto",
							onUpdate: () => {
								camera.lookAt(modelPos);
							},
						});
					}
				}
			}
			// Update the soft prev tracker *after* we’ve handled potential step injection
			prevBoardPosition.current = boardPosition;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [boardPosition, setBoardName, setIsWalking, camera]);

	// --- Animation: ensure no walking plays on initial load ---
	// Once, not on every actions change: the list grows when the deferred clips
	// land, and re-running this then would stop a walk already under way.
	const stoppedInitialWalk = useRef(false);
	useEffect(() => {
		if (stoppedInitialWalk.current) return;
		const walkAction = actions["Walk"];
		if (walkAction) {
			walkAction.stop();
			stoppedInitialWalk.current = true;
		}
	}, [actions]);

	// --- Animation: sync isWalking for animation state ---
	useEffect(() => {
		if (setIsWalking) {
			setIsWalking(animation !== "Idle" && animation !== "Wave");
		}
	}, [animation, setIsWalking]);

	useCrossfade(animation, actions, prevActionRef);

	useWalkCamera({
		animation,
		camera,
		meshRef,
		targetPos,
		boardPositionRef,
		origCamPos,
	});

	// --- Smooth movement & arrival detection ---
	useFrame((_, delta) => {
		if (!meshRef.current) return;
		const facing = meshRef.current.rotation;
		// Taken as an angle between -180° and 180°, so she turns the short way.
		const off = facingRef.current - facing.y;
		const turn = Math.atan2(Math.sin(off), Math.cos(off));
		facing.y += THREE.MathUtils.damp(0, turn, TURN_RATE, delta);
		const current = meshRef.current.position;
		const distance = current.distanceTo(targetPos.current);
		// if not moving, ensure we’re in Idle and stop Walk action
		if (!isMovingRef.current) {
			if (animation === "Walk") {
				setAnimation("Idle");
			}
			smoothFollow();
			// Set boardName only when mesh has fully arrived
			if (!boardNameSetRef.current) {
				const currentPos = meshRef.current.position;
				const target = targetPos.current;
				const dist = currentPos.distanceTo(target);
				if (dist < 0.01) {
					if (typeof boardPositionRef.current === "number") {
						setBoardName?.(meshPosition(boardPositionRef.current).name);
						boardNameSetRef.current = true;
					}
				}
			}
			return;
		}

		const arrivalThreshold = 0.05;

		if (distance <= arrivalThreshold) {
			meshRef.current.position.copy(targetPos.current);
			// Update last position
			lastBoardPositionRef.current = boardPositionRef.current as number;
			// If still on a move or return path, immediately trigger next step without stopping
			if (
				(movePathRef.current && movePathRef.current.length > 0) ||
				(returnPathRef.current && returnPathRef.current.length > 0)
			) {
				triggerArrival(boardPositionRef.current as number);
				smoothFollow();
				return;
			}
			// Final arrival: stop movement and walk animation
			isMovingRef.current = false;
			hasArrivedRef.current = true;
			// Here rather than in triggerArrival, which also fires for each tile
			// stepped through on the way — this is the one that means "landed".
			sfx.play("land");
			setIsWalking?.(false);
			// Proceed with any arrival logic (e.g., continue return path or resume a section jump)
			if (typeof boardPositionRef.current === "number") {
				if (
					sectionDestRef.current !== null &&
					boardPositionRef.current !== sectionDestRef.current &&
					(!movePathRef.current || movePathRef.current.length === 0)
				) {
					const cur = boardPositionRef.current as number;
					const dest = sectionDestRef.current as number;
					const pathFromHere = buildClockwisePath(cur, dest);
					if (pathFromHere.length > 1) {
						const resumed = resumeSectionJump();
						if (resumed) return;
					}
				}
				triggerArrival(boardPositionRef.current as number);
			}
			smoothFollow();
			return;
		}
		// continue walking towards target
		if (animation !== "Walk") {
			setAnimation("Walk");
		}
		const diffX = targetPos.current.x - current.x;
		const diffZ = targetPos.current.z - current.z;

		const distanceTotal = Math.hypot(diffX, diffZ);
		if (distanceTotal > arrivalThreshold) {
			// Compute direction vector
			const direction = targetPos.current.clone().sub(current).normalize();
			const moveDist = WALK_SPEED * delta;
			if (moveDist < distanceTotal) {
				// Move by fixed step toward target
				current.add(direction.multiplyScalar(moveDist));
			} else {
				// If close, snap exactly
				current.copy(targetPos.current);
			}
		}
		smoothFollow();
	});

	// --- Arrival logic ---
	// --- Extracted to avoid no-case-declarations warning ---
	const startReturnPath = () => {
		returnPathRef.current = [5, 4, 3, 2, 1, 0];
		if (meshRef.current) {
			returnRotationRef.current = facingRef.current;
		}
		const nextPos = returnPathRef.current.shift()!;
		setBoardPosition!(nextPos);
		const { position: newPos } = meshPosition(nextPos);
		targetPos.current.set(newPos.x, newPos.y, newPos.z);
		isMovingRef.current = true;
	};

	// --- Helper: ensure we keep walking toward a section destination if set ---
	const resumeSectionJump = () => {
		if (
			sectionDestRef.current === null ||
			typeof boardPositionRef.current !== "number"
		) {
			return false;
		}
		const cur = boardPositionRef.current as number;
		const dest = sectionDestRef.current as number;
		if (cur === dest) return false;

		// Build path from current to destination (clockwise)
		const pathFromHere = buildClockwisePath(cur, dest);

		// If only one hop remains (cur -> dest), perform that hop now
		if (pathFromHere.length === 2) {
			movePathRef.current = null;
			setBoardPosition!(dest);
			const { position: p } = meshPosition(dest);
			targetPos.current.set(p.x, p.y, p.z);
			isMovingRef.current = true;
			setAnimation("Walk");
			return true;
		}

		// Otherwise, take the next step and queue the rest
		const [, next, ...rest] = pathFromHere;
		if (typeof next !== "number") return false;
		movePathRef.current = rest;
		setBoardPosition!(next);
		const { position: p } = meshPosition(next);
		targetPos.current.set(p.x, p.y, p.z);
		isMovingRef.current = true;
		setAnimation("Walk");
		return true;
	};

	function triggerArrival(pos?: number) {
		// Hard guard: if we are traversing a user-selected section path, ignore tile specials entirely
		if (movePathRef.current && movePathRef.current.length > 0) {
			const nextPos = movePathRef.current.shift()!;
			setBoardPosition!(nextPos);
			const { position: newPos } = meshPosition(nextPos);
			targetPos.current.set(newPos.x, newPos.y, newPos.z);
			isMovingRef.current = true;
			if (prevActionRef.current !== "Walk") {
				setAnimation("Walk");
			}
			return;
		}
		// Safety: if a section destination exists and we haven't reached it yet, rebuild the remaining steps
		if (
			sectionDestRef.current !== null &&
			(typeof movePathRef.current === "object"
				? (movePathRef.current?.length ?? 0) === 0
				: true) &&
			typeof boardPositionRef.current === "number" &&
			boardPositionRef.current !== sectionDestRef.current
		) {
			const cur = boardPositionRef.current as number;
			const dest = sectionDestRef.current as number;
			const pathFromHere = buildClockwisePath(cur, dest);
			if (pathFromHere.length > 1) {
				const resumed = resumeSectionJump();
				if (resumed) return;
			}
		}
		// If a return path is in progress, walk through its positions
		if (returnPathRef.current && returnPathRef.current.length > 0) {
			const nextReturn = returnPathRef.current.shift()!;
			setBoardPosition!(nextReturn);
			const { position: newPos } = meshPosition(nextReturn);
			targetPos.current.set(newPos.x, newPos.y, newPos.z);
			isMovingRef.current = true;
			// Do not forcibly set animation or orientation; let movement logic handle it
			// (removed rotation and animation guards for return path)
			return;
		}
		if (arrivalTimeoutRef.current) {
			clearTimeout(arrivalTimeoutRef.current);
		}
		// Clear destination if no paths remain
		if (
			(!movePathRef.current || movePathRef.current.length === 0) &&
			(!returnPathRef.current || returnPathRef.current.length === 0)
		) {
			sectionDestRef.current = null;
		}
		// The walk is left running for useCrossfade to fade. Stopping it here
		// dropped her into the arms-out rest pose until the next clip took over.
		switch (pos) {
			case 0:
				setAnimation("Idle");
				// Clear return path when we finally reach start
				returnPathRef.current = null;
				break;
			case 1:
				setAnimation("Jump");
				if (actions["Jump"]) {
					const clip = actions["Jump"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						setAnimation("Idle");
					}, clip.duration * 1000);
				}
				break;
			case 6:
				countSetback();
				setAnimation("Defeated");
				if (actions["Defeated"]) {
					const clip = actions["Defeated"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						startReturnPath();
					}, clip.duration * 800);
				} else {
					// Fallback timing
					arrivalTimeoutRef.current = setTimeout(() => {
						startReturnPath();
					}, 800);
				}
				break;
			case 7:
				setAnimation("Headset");
				if (actions["Headset"]) {
					const clip = actions["Headset"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						setAnimation("Idle");
					}, clip.duration * 1000);
				}
				break;
			case 9:
				setAnimation("Jump");
				if (actions["Jump"]) {
					const clip = actions["Jump"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						setBoardPosition!(10);
						const { position: newPos } = meshPosition(10);
						targetPos.current.set(newPos.x, newPos.y, newPos.z);
						isMovingRef.current = true;
						setAnimation("Walk");
					}, clip.duration * 1000);
				} else {
					arrivalTimeoutRef.current = setTimeout(() => {
						setBoardPosition!(10);
						const { position: newPos } = meshPosition(10);
						targetPos.current.set(newPos.x, newPos.y, newPos.z);
						isMovingRef.current = true;
						setAnimation("Walk");
					}, 1000);
				}
				break;
			case 10:
				setAnimation("Game");
				if (actions["Game"]) {
					const clip = actions["Game"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						setAnimation("Idle");
					}, clip.duration * 1000);
				}
				break;
			case 12:
				setAnimation("Cheering");
				if (actions["Cheering"]) {
					const clip = actions["Cheering"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						if (waveTimeoutRef.current) {
							clearTimeout(waveTimeoutRef.current);
							waveTimeoutRef.current = null;
						}
						setAnimation("Idle");
						isMovingRef.current = false;
						setIsWalking?.(false);
					}, clip.duration * 1500);
				} else {
					setAnimation("Idle");
					isMovingRef.current = false;
					setIsWalking?.(false);
				}
				break;
			case 13:
				setAnimation("Dance");
				if (actions["Dance"]) {
					const clip = actions["Dance"].getClip();
					arrivalTimeoutRef.current = setTimeout(() => {
						if (waveTimeoutRef.current) {
							clearTimeout(waveTimeoutRef.current);
							waveTimeoutRef.current = null;
						}
						setAnimation("Idle");
						isMovingRef.current = false;
						setIsWalking?.(false);
					}, clip.duration * 1500);
				} else {
					setAnimation("Idle");
					isMovingRef.current = false;
					setIsWalking?.(false);
				}
				break;
			default:
				setAnimation("Idle");
		}
		facingRef.current = 0;
	}

	// --- Cleanup: arrival timeout ---
	useEffect(() => {
		return () => {
			if (arrivalTimeoutRef.current) {
				clearTimeout(arrivalTimeoutRef.current);
			}
		};
	}, []);

	// --- Render ---
	return (
		<>
			{/* Its own boundary: while these are in flight the character is already
			    standing on the board, idling, and must not be suspended with them. */}
			<Suspense fallback={null}>
				<ExtraAnimations onLoaded={setExtraClips} />
			</Suspense>
			<VisitorFigure ref={meshRef} visitorType={visitorType} />
		</>
	);
};

export default Model;

// Only these two are warmed ahead of the click: useProgress counts every preload,
// and the intro's button waits on it reaching 100.
useGLTF.preload("/animations/idle.glb");
useGLTF.preload("/animations/walk.glb");
