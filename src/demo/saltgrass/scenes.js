// The five photographs of the walk-in, in order. `door` is where the camera
// heads: x, y in the photo and its depth (1 = nearest). See walk.js.
export const SCENES = [
  { key: "arrive", label: "Arrive", ratio: 2560 / 1434, focus: [0.5, 0.5], focusM: [0.63, 0.5], far: 4, door: [0.616, 0.655, 0.27], reach: 0.97, hold: 0.34 },
  { key: "lounge", label: "Lounge", ratio: 4096 / 2752, focus: [0.5, 0.5], focusM: [0.56, 0.5], far: 2.6, door: [0.52, 0.42, 0.2], reach: 0.9, hold: 0.42 },
  { key: "dinner", label: "Dinner", ratio: 3584 / 4480, focus: [0.5, 0.46], focusM: [0.5, 0.5], far: 2.4, door: [0.55, 0.4, 0.15], reach: 0.45, hold: 0.5, night: true },
  { key: "bedroom", label: "Wake", ratio: 4096 / 2752, focus: [0.5, 0.5], focusM: [0.36, 0.5], far: 2.8, door: [0.277, 0.36, 0.14], reach: 0.93, hold: 0.42 },
  { key: "balcony", label: "Breakfast", ratio: 4096 / 2752, focus: [0.5, 0.45], focusM: [0.45, 0.5], far: 2.2, door: [0.56, 0.36, 0.1], reach: 0.13, hold: 0.6 },
];
