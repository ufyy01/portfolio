import AboutPin from "./aboutPin";
import ContactBear from "./contactBear";
import GameController from "./gameController";
import Headphones from "./headphones";
import Laptop from "./laptop";
import ProjectEasel from "./projectEasel";
import ResumeFolder from "./resumeFolder";
import SkillsToolbox from "./skillsToolbox";

/**
 * The board's drawings, afloat over their tiles. Each one bobs until the character
 * lands on its tile, and keeps clear of the line the character walks along.
 */
const TileObjects = () => (
	<>
		<AboutPin />
		<Laptop />
		<SkillsToolbox />
		<ProjectEasel />
		<Headphones />
		<ContactBear />
		<GameController />
		<ResumeFolder />
	</>
);

export default TileObjects;
