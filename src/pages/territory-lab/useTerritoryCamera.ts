import { computed, onUnmounted, shallowRef, type Ref } from 'vue';
import { clamp } from 'utils/math';

type Point = { x: number; y: number };
type Camera = Point & { scale: number };
const width = 1100;
const height = 790;
const overview: Camera = { x: width / 2, y: height / 2, scale: 1 };
const maxZoom = 5;

function constrained({ x, y, scale }: Camera) {
  const dx = width / (2 * scale);
  const dy = height / (2 * scale);
  return { x: clamp(x, dx, width - dx), y: clamp(y, dy, height - dy), scale };
}

export function useTerritoryCamera(scene: Ref<SVGSVGElement | null>) {
  const camera = shallowRef(overview);
  const viewBox = computed(() => {
    const { x, y, scale } = camera.value;
    const w = width / scale,
      h = height / scale;
    return [x - w / 2, y - h / 2, w, h].join(' ');
  });
  const pointers = new Map<number, Point>();
  const dragging = shallowRef(false);
  let moved = false;
  let frame = 0;
  let destination = overview;

  function stop() {
    cancelAnimationFrame(frame);
    destination = camera.value;
  }
  onUnmounted(stop);

  function glide(next: Camera, ms = 380) {
    stop();
    destination = constrained(next);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.value = destination;
      return;
    }
    const start = camera.value;
    const startTime = performance.now();
    function tick(now: number) {
      const progress = clamp((now - startTime) / ms, 0, 1);
      const ease = 1 - (1 - progress) ** 3;
      // Interpolate viewport size and origin together to keep the zoom anchor fixed.
      camera.value =
        progress === 1
          ? destination
          : {
              x: start.x + (destination.x - start.x) * ease,
              y: start.y + (destination.y - start.y) * ease,
              scale: 1 / ((1 - ease) / start.scale + ease / destination.scale),
            };
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function focus(id: string) {
    const area = scene.value?.querySelector<SVGPolygonElement>(
      '[data-id="' + CSS.escape(id) + '"]',
    );
    if (!area) return;
    const box = area.getBBox();
    glide({
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      scale: clamp(Math.min(width / (box.width + 90), height / (box.height + 90)), 1, maxZoom),
    });
  }
  function zoom(factor: number) {
    glide({ ...destination, scale: clamp(destination.scale * factor, 1, maxZoom) }, 240);
  }

  // Account for SVG letterboxing when the panel is wider than the artwork.
  function offset(point: Point) {
    const rect = scene.value!.getBoundingClientRect();
    const unit = Math.min(rect.width / width, rect.height / height);
    return {
      x: (point.x - rect.left - rect.width / 2) / unit,
      y: (point.y - rect.top - rect.height / 2) / unit,
    };
  }
  function anchored(from: Point, to: Point, scale: number): Camera {
    const before = offset(from),
      after = offset(to);
    const current = camera.value;
    return {
      x: current.x + before.x / current.scale - after.x / scale,
      y: current.y + before.y / current.scale - after.y / scale,
      scale,
    };
  }
  function wheel(event: WheelEvent) {
    if (!event.deltaY || pointers.size) return;
    if (destination.scale === 1 && camera.value.scale === 1 && event.deltaY > 0 && !event.ctrlKey)
      return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 500 : 1);
    const scale = clamp(
      destination.scale * Math.exp(-clamp(delta, -200, 200) * 0.0025),
      1,
      maxZoom,
    );
    glide(anchored(event, event, scale), 150);
  }
  function gesture() {
    const [first, second] = pointers.values();
    const a = first!,
      b = second ?? a;
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || pointers.size >= 2) return;
    stop();
    if (!pointers.size) moved = false;
    pointers.set(event.pointerId, event);
    if (pointers.size === 2) moved = true;
  }
  function move(event: PointerEvent) {
    const prior = pointers.get(event.pointerId);
    if (!prior) return;
    if (!moved && Math.hypot(event.x - prior.x, event.y - prior.y) < 5) return;
    moved = true;
    dragging.value = true;
    scene.value!.setPointerCapture(event.pointerId);
    const before = gesture();
    pointers.set(event.pointerId, event);
    const after = gesture();
    const factor = before.span && after.span ? after.span / before.span : 1;
    const scale = clamp(camera.value.scale * factor, 1, maxZoom);
    destination = camera.value = constrained(anchored(before, after, scale));
  }
  function up(event: PointerEvent) {
    pointers.delete(event.pointerId);
    if (!pointers.size) dragging.value = false;
  }
  function guardClick(event: MouseEvent) {
    if (moved && event.detail) event.stopPropagation();
  }
  return {
    camera,
    viewBox,
    dragging,
    maxZoom,
    zoom,
    focus,
    reset: () => glide(overview),
    wheel,
    down,
    move,
    up,
    guardClick,
  };
}
