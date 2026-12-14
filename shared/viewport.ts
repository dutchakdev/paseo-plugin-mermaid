import { clampZoom, type Size } from "./zoom";
import type { FlowLayout } from "./layout";
import type { SequenceDiagram } from "./sequence";

export type Point = { x: number; y: number };
export type Camera = Point & { zoom: number };
export const fit: Camera = { x: 0, y: 0, zoom: 1 };
const clamp = (value: number, limit: number) => limit === 0 ? 0 : Math.max(-limit, Math.min(limit, value));

export function constrain(camera: Camera, drawing: Size, viewport: Size): Camera {
  const zoom = clampZoom(camera.zoom);
  const excess = (size: number, space: number) => Math.max(0, (size * zoom - space) / 2);
  return { zoom, x: clamp(camera.x, excess(drawing.width, viewport.width)),
    y: clamp(camera.y, excess(drawing.height, viewport.height)) };
}

// Coordinates are relative to the viewport centre. Keep the point under the
// pointer fixed while zooming, even when a pinch translates at the same time.
export function move(camera: Camera, from: Point, to: Point, factor: number): Camera {
  const zoom = clampZoom(camera.zoom * factor);
  const ratio = zoom / camera.zoom;
  return { zoom, x: to.x + (camera.x - from.x) * ratio, y: to.y + (camera.y - from.y) * ratio };
}

export function diagramText(parsed: { kind: "flow"; layout: FlowLayout } | { kind: "sequence"; diagram: SequenceDiagram }) {
  const lines = parsed.kind === "flow"
    ? [...parsed.layout.nodes.map(node => node.label), ...parsed.layout.edges.map(edge => edge.label)]
    : [...parsed.diagram.participants.map(actor => actor.label), ...parsed.diagram.events.map(event => event.text)];
  return lines.filter(Boolean).join("\n");
}
