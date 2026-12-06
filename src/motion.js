// Motion tokens. Mirrors the table in CLAUDE.md; change both together.
export const DUR = { fast: 200, base: 450, slow: 900 };
export const EASE = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
};

// Expo-out decay for a continuously fed value: reaches 0.1% of its peak after `ms`.
export const decay = (dt, ms) => Math.exp((-dt * Math.log(1000)) / ms);
