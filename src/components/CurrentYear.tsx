import { useSyncExternalStore } from "react";

/** Set in vite.config.ts. */
declare const __BUILD_YEAR__: number;

const never = () => () => {};

/**
 * The built HTML carries the year it was built in. Starting from that year and then switching to
 * today's keeps the first render identical to the HTML, so an old build still works in a new year.
 */
const CurrentYear = () => (
  <>{useSyncExternalStore(never, () => new Date().getFullYear(), () => __BUILD_YEAR__)}</>
);

export default CurrentYear;
