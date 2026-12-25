import { useLayoutEffect, type Ref, type RefObject } from "react";
import type * as THREE from "three";
import type { VisitorType } from "@/lib/popupMessages";
import { Casual } from "./Casual";
import { Dev } from "./dev";
import { Formal } from "./formal";

const FIGURES = { recruiter: Formal, developer: Dev, other: Casual };

interface VisitorFigureProps {
	ref: RefObject<THREE.Object3D>;
	visitorType?: VisitorType | null;
}

/** The character, dressed for whoever is visiting. */
const VisitorFigure = ({ ref, visitorType }: VisitorFigureProps) => {
	// Set on the meshes themselves: on the group around them, as it was, the flag
	// does nothing, because three never passes it down.
	useLayoutEffect(() => {
		ref.current?.traverse((part) => {
			part.castShadow = true;
			part.receiveShadow = true;
		});
	}, [ref, visitorType]);

	if (!visitorType) return null;
	const Figure = FIGURES[visitorType];
	return (
		<Figure
			ref={ref as Ref<THREE.Group>}
			position={[-3.5, 0.1, 3.5]}
		/>
	);
};

export default VisitorFigure;
