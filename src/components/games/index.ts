// The three short games of the simulator (/vol). Each game calls onFinish() once the debrief has
// been seen; the page then offers to log the minutes and earn the stamp. Cases are drawn at random
// when the game opens (never during server rendering: games mount after a click or a query
// parameter) and "another one" draws a new set. Tower and prompt cases come from the chosen family
// of occupations (null: the general set); the page remounts the game (key) when the family changes.
export { PromptGame } from "./PromptGame";
export { SecurityGame } from "./SecurityGame";
export { TowerGame } from "./TowerGame";
