import type { ObjectDirective } from 'vue';

// Capture only after intentional movement so buttons inside a scroller still click normally.
function attachDrag(el: HTMLElement) {
  let start: { id: number; x: number; y: number; left: number; top: number } | undefined;
  let dragged = false;
  const controller = new AbortController();
  const { signal } = controller;
  el.addEventListener(
    'pointerdown',
    (event) => {
      dragged = false;
      if (
        event.pointerType !== 'mouse' ||
        event.button !== 0 ||
        (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)
      )
        return;
      const rect = el.getBoundingClientRect();
      if (
        event.clientX - rect.left >= el.clientWidth ||
        event.clientY - rect.top >= el.clientHeight
      )
        return;
      start = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: el.scrollLeft,
        top: el.scrollTop,
      };
    },
    { signal },
  );
  el.addEventListener(
    'pointermove',
    (event) => {
      if (!start || start.id !== event.pointerId) return;
      if (!(event.buttons & 1)) {
        finish();
        return;
      }
      const dx = event.clientX - start.x,
        dy = event.clientY - start.y;
      if (!dragged) {
        if (Math.hypot(dx, dy) < 5) return;
        el.setPointerCapture(event.pointerId);
        dragged = true;
        el.classList.add('is-dragging');
      }
      el.scrollTo(start.left - dx, start.top - dy);
    },
    { signal },
  );
  function finish() {
    start = undefined;
    el.classList.remove('is-dragging');
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(name, finish, { signal });
  el.addEventListener(
    'pointerleave',
    () => {
      if (!dragged) finish();
    },
    { signal },
  );
  el.addEventListener(
    'click',
    (event) => {
      if (!dragged || !event.detail) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true, signal },
  );
  return () => controller.abort();
}

const cleanup = new WeakMap<HTMLElement, () => void>();
export const vDragScroll: ObjectDirective<HTMLElement, boolean | undefined> = {
  mounted(el, binding) {
    if (binding.value === false) return;
    el.classList.add('drag-scroll');
    cleanup.set(el, attachDrag(el));
  },
  unmounted(el) {
    cleanup.get(el)?.();
    cleanup.delete(el);
  },
};
