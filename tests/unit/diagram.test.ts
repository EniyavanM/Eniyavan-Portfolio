import { describe, expect, it } from 'vitest';
import { diagrams } from '@/data/diagrams';
import { autoRoute, labelPoint, validateDiagram } from '@/utils/diagram-geometry';

describe('autoRoute', () => {
  it('connects side by side boxes from right edge to left edge', () => {
    const pts = autoRoute({ x: 0, y: 0, w: 100, h: 50 }, { x: 200, y: 0, w: 100, h: 50 });
    expect(pts[0]).toEqual([100, 25]);
    expect(pts.at(-1)).toEqual([200, 25]);
  });

  it('connects stacked boxes from bottom edge to top edge', () => {
    const pts = autoRoute({ x: 0, y: 0, w: 100, h: 50 }, { x: 0, y: 120, w: 100, h: 50 });
    expect(pts[0]).toEqual([50, 50]);
    expect(pts.at(-1)).toEqual([50, 120]);
  });

  it('routes right-to-left when the target is on the left', () => {
    const pts = autoRoute({ x: 300, y: 0, w: 100, h: 50 }, { x: 0, y: 40, w: 100, h: 50 });
    expect(pts[0]).toEqual([300, 25]);
    expect(pts.at(-1)).toEqual([100, 65]);
    // orthogonal: every segment is horizontal or vertical
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]] as [[number, number], [number, number]];
      expect(a[0] === b[0] || a[1] === b[1]).toBe(true);
    }
  });
});

describe('labelPoint', () => {
  it('sits on the midpoint of the longest segment', () => {
    expect(
      labelPoint([
        [0, 0],
        [10, 0],
        [10, 100],
      ]),
    ).toEqual([10, 50]);
  });
});

describe('validateDiagram', () => {
  it('accepts every shipped diagram', () => {
    for (const d of Object.values(diagrams)) expect(() => validateDiagram(d)).not.toThrow();
  });

  it('rejects edges that point at unknown nodes', () => {
    const bad = { ...diagrams.daymark!, edges: [{ from: 'ui', to: 'nope' }] };
    expect(() => validateDiagram(bad)).toThrow(/nope/);
  });

  it('rejects nodes outside the viewBox', () => {
    const d = diagrams.daymark!;
    const bad = { ...d, nodes: [...d.nodes, { id: 'far', label: 'Far', x: d.width, y: 0 }] };
    expect(() => validateDiagram(bad)).toThrow(/far/);
  });
});
