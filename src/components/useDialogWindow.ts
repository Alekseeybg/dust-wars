import { computed, ref, watch } from 'vue';
import { clamp } from 'utils/math';

type Operation = 'move' | 'resize';
type Bounds = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;
const margin = 8;

export function useDialogWindow() {
  const panel = ref<HTMLElement | null>(null);
  const bounds = ref<Bounds>();
  let minimum: Pick<Bounds, 'width' | 'height'> | undefined;

  function fit(rect: Bounds): Bounds {
    const { width: minWidth, height: minHeight } = minimum ?? rect;
    const maxWidth = window.innerWidth - 2 * margin;
    const maxHeight = window.innerHeight - 2 * margin;
    const width = clamp(rect.width, Math.min(minWidth, maxWidth), maxWidth);
    const height = clamp(rect.height, Math.min(minHeight, maxHeight), maxHeight);
    return {
      width,
      height,
      left: clamp(rect.left, margin, window.innerWidth - width - margin),
      top: clamp(rect.top, margin, window.innerHeight - height - margin),
    };
  }

  function adjust(rect: Bounds, operation: Operation, dx: number, dy: number) {
    if (operation === 'move') return fit({ ...rect, left: rect.left + dx, top: rect.top + dy });
    // Keep the opposite corner anchored when the pointer leaves the viewport.
    return fit({
      ...rect,
      width: Math.min(rect.width + dx, window.innerWidth - rect.left - margin),
      height: Math.min(rect.height + dy, window.innerHeight - rect.top - margin),
    });
  }

  const positioned = computed(() => !!bounds.value);
  const style = computed(() => {
    if (!bounds.value) return;
    const { left, top, width, height } = bounds.value;
    return {
      '--window-left': left + 'px',
      '--window-top': top + 'px',
      '--window-width': width + 'px',
      '--window-height': height + 'px',
    };
  });
  function reset() {
    bounds.value = undefined;
  }
  function measure() {
    const { left, top, width, height } = panel.value!.getBoundingClientRect();
    return { left, top, width, height };
  }
  // Read the original responsive dimensions without the user's position or size.
  function captureDefault() {
    const element = panel.value;
    if (!element) return;
    const modifier = 'dust-dialog--positioned';
    const wasPositioned = element.classList.contains(modifier);
    if (wasPositioned) element.classList.remove(modifier);
    // Quasar may still be scaling the opening dialog. Layout sizes ignore that transform.
    const layout = getComputedStyle(element);
    minimum = { width: parseFloat(layout.width), height: parseFloat(layout.height) };
    if (wasPositioned) element.classList.add(modifier);
    if (bounds.value) bounds.value = fit(bounds.value);
  }
  function start(event: PointerEvent, operation: Operation) {
    if (!event.isPrimary || event.button !== 0 || !panel.value) return;
    const handle = event.currentTarget as HTMLElement;
    if (operation === 'move' && (event.target as Element).closest('button')) return;
    const initial = measure();
    minimum ??= initial;
    let dragging = false;
    const { pointerId, clientX, clientY } = event;
    handle.setPointerCapture(pointerId);
    const listeners = new AbortController();
    const { signal } = listeners;
    handle.addEventListener(
      'pointermove',
      (next) => {
        if (next.pointerId !== pointerId) return;
        const dx = next.clientX - clientX;
        const dy = next.clientY - clientY;
        if (!dragging && Math.hypot(dx, dy) < 3) return;
        dragging = true;
        bounds.value = adjust(initial, operation, dx, dy);
      },
      { signal },
    );
    handle.addEventListener(
      'lostpointercapture',
      (end) => {
        if (end.pointerId === pointerId) listeners.abort();
      },
      { signal },
    );
  }
  function onKey(event: KeyboardEvent, operation: Operation) {
    if (event.target !== event.currentTarget || !panel.value) return;
    if (event.key === 'Home') {
      event.preventDefault();
      reset();
      return;
    }
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (!dx && !dy) return;
    event.preventDefault();
    const step = event.shiftKey ? 40 : 10;
    bounds.value = adjust(bounds.value ?? measure(), operation, dx * step, dy * step);
  }
  watch(
    panel,
    (element, previous, onCleanup) => {
      if (!element?.classList.contains('dust-dialog--window')) return;
      window.addEventListener('resize', captureDefault);
      onCleanup(() => window.removeEventListener('resize', captureDefault));
    },
    { flush: 'post' },
  );
  return { panel, positioned, style, start, onKey, reset, captureDefault };
}
