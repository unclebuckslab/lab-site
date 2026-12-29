// @ts-nocheck
// How each form sits in the frame. Labels are points in the form's own space (scripts/field/build.py).
const place = (lat, lon) => [(lon + 104.988769) * Math.cos(39.73 * Math.PI / 180) * 20, 0, -(lat - 39.726689) * 20];
const tile = (c, r, layers) => [(c - 5.5) * 0.2, layers * 0.05 + 0.02, (r - 3.5) * 0.2];
export const FORMS = {
  denver: { src: '/field/denver.bin', tilt: 0.95, scale: 1.45, y: 0.3, sway: 0.1, yaw: -0.1, stem: 0.22, off: [0.06, 0], px: 1.3, small: 1.6, sy: 0.3, soff: [-0.3, 0], head: { off: [0.3, 0], scale: 1.35 },
    labels: [{ at: place(39.7005, -104.9705), text: 'Wash Park', flat: true }] },
  bridges: { src: '/field/bridges.bin', tilt: 0.42, scale: 1.0, y: -0.2, spin: 0.7, yaw: -0.2, globe: 1, off: [0.3, 0], px: 1.25, small: 0.8, sy: 0, head: { off: [0.46, 0], y: -0.1, scale: 1.02 } },
  dorkgraphs: { src: '/field/dorkgraphs.bin', tilt: 0.72, scale: 1.16, y: -0.02, sway: 0.18, yaw: -0.22, off: [0.22, 0.02], px: 1.5, small: 0.92, head: { off: [0.4, 0], scale: 1 },
    labels: [['WA', 1, 2, 9], ['KY', 6, 4, 6], ['VA', 8, 4, 6], ['MD', 9, 4, 6], ['DC', 9, 5, 6]].map(([text, c, r, l]) => ({ text, at: tile(c, r, l) })) },
  congress: { src: '/field/congress.bin', tilt: 0.75, scale: 1.05, y: -0.12, sway: 0.2, yaw: 0, off: [0.24, 0], px: 1.7, small: 0.78, head: { off: [0.44, -0.04], scale: 0.74 } },
};
