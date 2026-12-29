import { trades } from "./trades";

const titles = trades.map((t) => t.title);

/** The app's own trades. */
export const useWorkTypes = () => titles;
