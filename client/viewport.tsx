import React, { useEffect, useRef, type ReactNode } from "react";
import { PanResponder, Platform, View, type ViewStyle, type GestureResponderEvent } from "react-native";
import { constrain, fit, move, type Camera, type Point } from "../shared/viewport";
import type { Size } from "../shared/zoom";

type Frame = Point & { distance: number };
function frame(points: Point[]): Frame {
  const [a, b] = points;
  if (!b) return { ...a, distance: 0 };
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
}

type Props = { camera: Camera; setCamera: React.Dispatch<React.SetStateAction<Camera>>;
  size: Size; drawing: Size; children: ReactNode };

export function Viewport({ camera, setCamera, size, drawing, children }: Props) {
  const ref = useRef<View>(null);
  const previous = useRef<Frame | null>(null);
  const origin = useRef<Point>({ x: 0, y: 0 });
  const lastTap = useRef<{ point: Point; time: number } | null>(null);
  const visible = constrain(camera, drawing, size);

  function drag(points: Point[]) {
    const before = previous.current;
    const next = previous.current = points.length ? frame(points) : null;
    if (!before || !next || !!before.distance !== !!next.distance) return;
    const factor = before.distance ? next.distance / before.distance : 1;
    setCamera(value => constrain(move(constrain(value, drawing, size), before, next, factor), drawing, size));
  }

  useEffect(() => {
    if (Platform.OS !== "web" || !ref.current) return;
    const node = ref.current as unknown as HTMLElement;
    const pointers = new Map<number, Point>();
    const point = (event: MouseEvent): Point => {
      const rect = node.getBoundingClientRect();
      return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const at = point(event);
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1);
      setCamera(value => constrain(move(constrain(value, drawing, size), at, at,
        Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002))), drawing, size));
    };
    // A label owns selection. Drag the canvas or a shape to move the diagram.
    const onLabel = (event: MouseEvent) => (event.target as Element)?.closest?.('[data-testid="mermaid-label"]');
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || (onLabel(event) && event.pointerType === "mouse")) return;
      if (pointers.size >= 2) return;
      if (!onLabel(event)) node.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, point(event));
      previous.current = frame([...pointers.values()]);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, point(event));
      drag([...pointers.values()]);
    };
    const up = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return;
      previous.current = pointers.size ? frame([...pointers.values()]) : null;
    };
    const reset = (event: MouseEvent) => { if (!onLabel(event)) setCamera(fit); };
    node.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", pointerMove);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    node.addEventListener("lostpointercapture", up);
    node.addEventListener("dblclick", reset);
    return () => {
      previous.current = null;
      node.removeEventListener("wheel", wheel);
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", pointerMove);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      node.removeEventListener("lostpointercapture", up);
      node.removeEventListener("dblclick", reset);
    };
  }, [size.width, size.height, drawing.width, drawing.height, setCamera]);

  const touches = (event: GestureResponderEvent) => event.nativeEvent.touches.map(touch =>
    ({ x: touch.pageX - origin.current.x, y: touch.pageY - origin.current.y }));
  const handlers = Platform.OS === "web" ? {} : PanResponder.create({
    onMoveShouldSetPanResponder: (e, state) => e.nativeEvent.touches.length > 1 || Math.hypot(state.dx, state.dy) > 6,
    onPanResponderGrant: e => { previous.current = frame(touches(e)); lastTap.current = null; },
    onPanResponderMove: e => drag(touches(e)),
    onPanResponderRelease: () => { previous.current = null; },
    onPanResponderTerminate: () => { previous.current = null; },
  }).panHandlers;
  return (
    <View testID="mermaid-viewport" ref={ref} collapsable={false} {...handlers}
      onLayout={() => {
        if (Platform.OS !== "web") ref.current?.measureInWindow((x,y,w,h) => { origin.current = { x:x+w/2, y:y+h/2 }; });
      }}
      onTouchStart={event => {
        if (Platform.OS === "web" || event.nativeEvent.touches.length !== 1) return;
        const point = touches(event)[0], last = lastTap.current;
        const time = Date.now();
        if (last && time-last.time < 300 && Math.hypot(last.point.x-point.x,last.point.y-point.y) < 24) {
          setCamera(fit);
          lastTap.current = null;
        } else lastTap.current = { time, point };
      }}
      style={{ flex:1, overflow:"hidden", alignItems:"center", justifyContent:"center",
        ...(Platform.OS === "web" ? { touchAction:"none" as const, cursor:"grab" as const } : {}) } as ViewStyle}>
      <View style={{ flexShrink:0, transform:[{translateX:visible.x},{translateY:visible.y}] }}>{children}</View>
    </View>
  );
}
