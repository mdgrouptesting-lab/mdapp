import { trades } from "./trades";

const titles = trades.map((t) => t.title);

/** The app's own trades. "Work Types" in the main admin is a website setting and is not used here. */
export const useWorkTypes = () => titles;
