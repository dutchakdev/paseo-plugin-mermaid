import { expect, it } from "vitest";
import { constrain, diagramText, fit, move } from "../shared/viewport";
import { parseSequence } from "../shared/sequence";
import { parseFlowchart } from "../shared/flowchart";
import { layoutFlowchart } from "../shared/layout";

it("anchors the point under a moving pinch and reverses wheel zoom", () => {
  const a = { x: 12, y: -5 }, b = { x: 22, y: 4 };
  const zoomed = move(fit, a, b, 2);
  expect(zoomed).toEqual({ x: -2, y: 14, zoom: 2 });
  expect(move(zoomed, b, a, 0.5)).toEqual(fit);
});
it("clamps drag to the diagram edges and centres axes that fit", () => {
  const size = { width: 100, height: 60 };
  expect(constrain({ x: 999, y: 100, zoom: 2 }, size, {width: 90,height: 120})).toEqual({x:55,y:0,zoom:2});
  expect(constrain({x:-90,y:0,zoom:1},size,size)).toEqual(fit);
});
it("copies labels, messages and notes without Mermaid syntax", () => {
  const diagram = parseSequence("sequenceDiagram\nparticipant A as Alice\nA->>B: Hello\nNote over A: Wait")!;
  expect(diagramText({kind:"sequence",diagram})).toBe("Alice\nB\nHello\nWait");
  const layout = layoutFlowchart(parseFlowchart("flowchart LR\n A[Start] -->|Next| B[Done]")!);
  expect(diagramText({kind:"flow",layout})).toBe("Start\nDone\nNext");
});
