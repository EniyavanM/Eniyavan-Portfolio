import type { DiagramNode, DiagramSpec } from '@/data/diagrams';

export type Point = [number, number];
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const NODE_W = 160;
export const NODE_H = 56;

export function rectOf(node: DiagramNode): Rect {
  return { x: node.x, y: node.y, w: node.w ?? NODE_W, h: node.h ?? NODE_H };
}

/** Orthogonal route between two boxes: side-to-side when mostly horizontal, else top-to-bottom. */
export function autoRoute(a: Rect, b: Rect): Point[] {
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  const dx = bcx - acx;
  const dy = bcy - acy;

  if (Math.abs(dx) >= Math.abs(dy)) {
    const sx = dx >= 0 ? a.x + a.w : a.x;
    const ex = dx >= 0 ? b.x : b.x + b.w;
    if (acy === bcy)
      return [
        [sx, acy],
        [ex, bcy],
      ];
    const mx = (sx + ex) / 2;
    return [
      [sx, acy],
      [mx, acy],
      [mx, bcy],
      [ex, bcy],
    ];
  }

  const sy = dy >= 0 ? a.y + a.h : a.y;
  const ey = dy >= 0 ? b.y : b.y + b.h;
  if (acx === bcx)
    return [
      [acx, sy],
      [bcx, ey],
    ];
  const my = (sy + ey) / 2;
  return [
    [acx, sy],
    [acx, my],
    [bcx, my],
    [bcx, ey],
  ];
}

export function labelPoint(points: Point[]): Point {
  let best: Point = points[0] ?? [0, 0];
  let bestLen = -1;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1] as Point;
    const [bx, by] = points[i] as Point;
    const len = Math.abs(bx - ax) + Math.abs(by - ay);
    if (len > bestLen) {
      bestLen = len;
      best = [(ax + bx) / 2, (ay + by) / 2];
    }
  }
  return best;
}

/** Arrowhead triangle at the end of a route, pointing along the last segment. */
export function arrowHead(points: Point[], size = 6): string {
  const [ex, ey] = points.at(-1) as Point;
  const [px, py] = points.at(-2) as Point;
  const len = Math.hypot(ex - px, ey - py) || 1;
  const ux = (ex - px) / len;
  const uy = (ey - py) / len;
  const bx = ex - ux * size;
  const by = ey - uy * size;
  const half = size * 0.6;
  return `${ex},${ey} ${bx - uy * half},${by + ux * half} ${bx + uy * half},${by - ux * half}`;
}

export function toPath(points: Point[]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
}

/** Fails the build on broken diagram data instead of rendering something misleading. */
export function validateDiagram(spec: DiagramSpec): void {
  const ids = new Set(spec.nodes.map((n) => n.id));
  for (const n of spec.nodes) {
    const r = rectOf(n);
    if (r.x < 0 || r.y < 0 || r.x + r.w > spec.width || r.y + r.h > spec.height) {
      throw new Error(
        `Diagram "${spec.id}": node "${n.id}" lies outside the ${spec.width}x${spec.height} viewBox`,
      );
    }
  }
  for (const e of spec.edges) {
    for (const end of [e.from, e.to]) {
      if (!ids.has(end))
        throw new Error(`Diagram "${spec.id}": edge references unknown node "${end}"`);
    }
  }
}
