/** True when the visitor has asked their system for less motion. Every animation checks this. */
export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
