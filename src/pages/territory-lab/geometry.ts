import brooklyn from './brooklyn.json';

// Each ring walks junction IDs clockwise. A shared chain is authored in one direction only.
interface Edge {
  points: number[][];
  sides: string[];
}
const vertices: Record<string, number[]> = brooklyn.vertices;
const bends: Record<string, number[][]> = brooklyn.bends;
const chains = new Map<string, Edge>();
export const neighbors = new Map<string, string[]>();

export const territories = brooklyn.territories.map((area) => {
  const ring = area.ring;
  const polygon: number[][] = [];
  if (neighbors.has(area.id)) throw new Error('Duplicate territory ' + area.id);
  neighbors.set(area.id, []);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]!;
    const reverse = !!bends[b + '-' + a];
    const key = reverse ? b + '-' + a : a + '-' + b;
    const shape = bends[key];
    if (!shape || !vertices[a] || !vertices[b]) throw new Error('Invalid edge ' + key);
    const interior = reverse ? [...shape].reverse() : shape;
    polygon.push(vertices[a], ...interior);
    const existing = chains.get(key);
    if (!existing) {
      chains.set(key, { points: [vertices[a], ...interior, vertices[b]], sides: [area.id] });
      return;
    }
    const adjacent = existing.sides[0]!;
    if (existing.sides.length !== 1 || existing.points[0] !== vertices[b])
      throw new Error('Invalid shared edge ' + key);
    existing.sides.push(area.id);
    neighbors.get(area.id)!.push(adjacent);
    neighbors.get(adjacent)!.push(area.id);
  });
  return { ...area, points: polygon.join(' ') };
});
export const edges = Array.from(chains, ([id, edge]) => ({
  id,
  points: edge.points.join(' '),
  left: edge.sides[0]!,
  right: edge.sides[1],
}));
