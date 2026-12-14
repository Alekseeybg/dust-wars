import { nextTick, ref } from 'vue';
import { clamp } from 'utils/math';

type Point = { x: number; y: number };
function gesture(touches: TouchList) {
  const first = touches[0];
  if (!first) return;
  const second = touches[1] ?? first;
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
    span: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
  };
}

export function useMapZoom() {
  const viewport = ref<HTMLDivElement>();
  const zoom = ref(1);
  const maxZoom = 3;
  let previous: ReturnType<typeof gesture>;

  // Preserve the map point beneath the mouse or the midpoint of the two fingers.
  function scaleTo(value: number, from: Point, to: Point = from) {
    const el = viewport.value;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = clamp(value, 1, maxZoom);
    const ratio = next / zoom.value;
    const left = (el.scrollLeft + from.x - rect.left) * ratio - (to.x - rect.left);
    const top = (el.scrollTop + from.y - rect.top) * ratio - (to.y - rect.top);
    zoom.value = next;
    void nextTick(() => el.scrollTo(left, top));
  }
  function wheel(event: WheelEvent) {
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 500 : 1);
    if (!delta || (zoom.value === 1 && delta > 0 && !event.ctrlKey)) return;
    event.preventDefault();
    scaleTo(zoom.value * Math.exp(-clamp(delta, -200, 200) * 0.002), {
      x: event.clientX,
      y: event.clientY,
    });
  }
  function resetGesture(event: TouchEvent) {
    previous = gesture(event.touches);
  }
  function touchMove(event: TouchEvent) {
    const current = gesture(event.touches);
    if (!previous || !current) return;
    if (previous.span && current.span) {
      event.preventDefault();
      scaleTo((zoom.value * current.span) / previous.span, previous, current);
    } else if (zoom.value > 1) {
      event.preventDefault();
      scaleTo(zoom.value, previous, current);
    }
    previous = current;
  }
  function resize(step: number) {
    const rect = viewport.value?.getBoundingClientRect();
    if (rect)
      scaleTo(zoom.value + step, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }
  return { viewport, zoom, maxZoom, wheel, resetGesture, touchMove, resize };
}
