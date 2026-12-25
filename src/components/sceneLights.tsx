import { useMemo } from "react";
import * as THREE from "three";
import { useSkyTheme, type SkyPhase } from "@/lib/sky";

/**
 * One sun (or moon) that casts the shadows, and a soft fill from the sky so the
 * shaded sides stay readable. Matched to the sky behind the board.
 */
const LIGHT: Record<
	SkyPhase,
	{ sun: string; strength: number; sky: string; ground: string; fill: number }
> = {
	sunrise: { sun: "#ffc58f", strength: 2.6, sky: "#ffe7d1", ground: "#c9a6a0", fill: 1.7 },
	day: { sun: "#fff3dc", strength: 2.7, sky: "#eef6ff", ground: "#d8c4b0", fill: 1.8 },
	dusk: { sun: "#ffa98f", strength: 2.4, sky: "#f6d3ea", ground: "#8f86b8", fill: 1.7 },
	night: { sun: "#bcd0ff", strength: 2.0, sky: "#b9c8f2", ground: "#6b6f99", fill: 1.5 },
};

/** Half the width the shadow camera sees: the board, and a little spare. */
const REACH = 7;

const SceneLights = () => {
	const { phase } = useSkyTheme();
	const light = LIGHT[phase];
	const shadowCamera = useMemo(
		() => new THREE.OrthographicCamera(-REACH, REACH, REACH, -REACH, 1, 30),
		[],
	);

	return (
		<>
			<hemisphereLight args={[light.sky, light.ground, light.fill]} />
			<directionalLight
				position={[-7, 11, 6]}
				color={light.sun}
				intensity={light.strength}
				castShadow
				shadow-mapSize={[1024, 1024]}
				shadow-camera={shadowCamera}
				shadow-normalBias={0.03}
				shadow-radius={5}
			/>
		</>
	);
};

export default SceneLights;
