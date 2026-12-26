import { Suspense } from "react";
// First, and for its side effect: it starts reporting load progress to the
// intro, and the preloads it needs to catch run at the module scope of the
// imports below.
import "@/lib/sceneProgress";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { NeutralToneMapping } from "three";
import AdaptiveResolution from "../components/adaptiveResolution";
import Dice from "../components/dice";
import Model from "../components/model";
import Board from "../components/board";
import BoardMotion from "../components/boardMotion";
import OpeningShot from "../components/openingShot";
import SceneLights from "../components/sceneLights";
import SceneReady from "../components/sceneReady";
import TileObjects from "../components/tileObjects";
import SnapshotCamera from "../components/snapshotCamera";

import { useIsMobile } from "@/lib/useMoble";
function Home() {
	// detect mobile devices

	const isMobile = useIsMobile();

	return (
		<div className="w-full h-full overflow-hidden ">
			<Canvas
				camera={{
					position: isMobile ? [-20, 3, 20] : [-15, 1, 15],
					fov: isMobile ? 50 : 30,
				}}
				// Keeps colours as drawn; the default film curve greys the whites.
				gl={{ toneMapping: NeutralToneMapping }}
				shadows>
				<OrbitControls
					makeDefault
					enableRotate={false}
					enablePan={true}
					minDistance={10}
					maxDistance={40}
					zoomSpeed={0.5}
					maxPolarAngle={Math.PI / 3}
					minPolarAngle={Math.PI / 4}
					minAzimuthAngle={-Math.PI / 6}
					maxAzimuthAngle={Math.PI / 6}
				/>

				{/* Keeps a suspending asset inside the canvas. Without it the nearest
				    boundary is the route's, so one late model would tear down the whole
				    Canvas and rebuild the WebGL context behind the intro. */}
				<SceneLights />
				<AdaptiveResolution />
				<Suspense fallback={null}>
					<BoardMotion>
						<Dice />
						<Model />
						<Board />
						<TileObjects />
					</BoardMotion>
					<OpeningShot />
					{/* Inside the boundary on purpose: it should only report a frame
					    once the board and figure are in it, not while they suspend. */}
					<SceneReady />
					<SnapshotCamera />
				</Suspense>
			</Canvas>
		</div>
	);
}

export default Home;
