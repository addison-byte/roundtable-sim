export interface Point {
  x: number;
  y: number;
}

// Returns (cx, cy) for a seat at index i out of total seats,
// arranged clockwise starting from the top (12 o'clock), offset by one
// position to leave a gap for "Me" at the top.
export function seatPosition(
  index: number,
  total: number, // total non-me seats (2N)
  cx: number,
  cy: number,
  radius: number,
  meIndex: number = 0 // "Me" occupies this slot in the full (total+1) ring
): Point {
  const ringTotal = total + 1; // total seats including "Me"
  // Seat index in the full ring: shift past Me's position
  const ringIndex = index < meIndex ? index : index + 1;
  const angle = (ringIndex / ringTotal) * 2 * Math.PI - Math.PI / 2;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

export function mePosition(cx: number, cy: number, radius: number): Point {
  // "Me" always at the top (12 o'clock)
  const angle = -Math.PI / 2;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

export function seatRadius(n: number): number {
  if (n <= 10) return 18;
  if (n <= 20) return 14;
  if (n <= 40) return 10;
  return 7;
}

export function tableRadius(svgSize: number): number {
  return svgSize * 0.36;
}
