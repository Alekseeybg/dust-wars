<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { useGameStore } from 'stores/game';
import type { TutorialStep } from 'domain/tutorial';
import TutorialGuide from './TutorialGuide.vue';
import TutorialArrow from './TutorialArrow.vue';
import { clamp } from 'utils/math';

const game = useGameStore();
const props = defineProps<{ encounter?: boolean }>();
type Point = { left: number; top: number };
type Rect = Point & { width: number; height: number };
const margin = 12;
const anchors = new Map<TutorialStep, string>([
  ['buy', 'buy-opium'],
  ['cargo', 'cargo'],
  ['openHarlem', 'travel'],
  ['selectHarlem', 'harlem'],
  ['travelHarlem', 'go'],
  ['sell', 'sell-opium'],
  ['profit', 'profit'],
  ['openManhattan', 'travel'],
  ['selectManhattan', 'manhattan'],
  ['travelManhattan', 'go'],
  ['debt', 'debt'],
  ['status', 'status'],
  ['news', 'news'],
]);
const interactive = computed(
  () =>
    props.encounter ||
    (game.tutorial !== null &&
      [
        'buy',
        'openHarlem',
        'selectHarlem',
        'travelHarlem',
        'sell',
        'openManhattan',
        'selectManhattan',
        'travelManhattan',
      ].includes(game.tutorial)),
);
const guide = ref<HTMLElement>();
const bounds = shallowRef<Rect>();
const guidePosition = shallowRef<Point>();
const manualPosition = shallowRef<Point>();
const arrowBelow = ref(false);
const arrowLeft = ref('50%');
let target: HTMLElement | null = null;
let frame = 0;
let lastStep: TutorialStep | null = null;
let centerRequested = false;
let modalLayout: HTMLElement | null = null;
let reservedWidth = 0;
let reservedHeight = 0;
let roomCheck = '';
let drag: { pointerId: number; x: number; y: number; start: Point } | null = null;

function fitPoint(point: Point, width: number, height: number): Point {
  return {
    left: clamp(
      point.left,
      margin,
      Math.max(margin, document.documentElement.clientWidth - width - margin),
    ),
    top: clamp(point.top, margin, Math.max(margin, window.innerHeight - height - margin)),
  };
}

function adjacentPosition(box: Rect | undefined, width: number, height: number): Point {
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  if (!box)
    return fitPoint(
      { left: (viewportWidth - width) / 2, top: (viewportHeight - height) / 2 },
      width,
      height,
    );

  const horizontalGap = 18;
  const verticalGap = props.encounter ? 12 : 54;
  const right = box.left + box.width;
  const bottom = box.top + box.height;
  const centerX = box.left + (box.width - width) / 2;
  const centerY = box.top + (box.height - height) / 2;
  const availableRight = viewportWidth - margin - right;
  const availableLeft = box.left - margin;
  const availableAbove = box.top - margin;
  const availableBelow = viewportHeight - margin - bottom;
  // Prefer a horizontal placement whenever the target and the guide fit side by side.
  if (availableRight >= width + horizontalGap || availableLeft >= width + horizontalGap) {
    const useRight =
      availableRight >= width + horizontalGap &&
      (props.encounter || availableRight >= availableLeft);
    return fitPoint(
      { left: useRight ? right + horizontalGap : box.left - width - horizontalGap, top: centerY },
      width,
      height,
    );
  }
  // On narrow screens the modal reserves the lower portion for the guide.
  const useBelow = props.encounter || availableBelow >= availableAbove;
  return fitPoint(
    { left: centerX, top: useBelow ? bottom + verticalGap : box.top - height - verticalGap },
    width,
    height,
  );
}

function updateGuidePosition(box: Rect | undefined) {
  const panel = guide.value;
  if (!panel) return;
  const width = panel.offsetWidth;
  const height = panel.offsetHeight;
  if (props.encounter && target?.parentElement) {
    const parent = target.parentElement;
    if (modalLayout !== parent || width !== reservedWidth || height !== reservedHeight) {
      modalLayout = parent;
      reservedWidth = width;
      reservedHeight = height;
      parent.style.setProperty('--tutorial-guide-width', `${width}px`);
      parent.style.setProperty('--tutorial-guide-height', `${height}px`);
    }
  }
  const next = manualPosition.value
    ? fitPoint(manualPosition.value, width, height)
    : adjacentPosition(box, width, height);
  if (box && target && !props.encounter && !manualPosition.value && !target.closest('.topbar')) {
    const targetBox = target.getBoundingClientRect();
    const key = [
      lastStep,
      document.documentElement.clientWidth,
      window.innerHeight,
      width,
      height,
      targetBox.width,
      targetBox.height,
    ].join(':');
    const overlaps =
      next.left < box.left + box.width &&
      next.left + width > box.left &&
      next.top < box.top + box.height &&
      next.top + height > box.top;
    if (overlaps && roomCheck !== key) {
      roomCheck = key;
      const targetTop = Math.max(headerBottom(target) + 8, margin + height + 54);
      if (targetTop + targetBox.height <= window.innerHeight - margin) {
        window.scrollBy({ top: targetBox.top - targetTop, behavior: 'instant' });
      }
    }
  }
  if (
    manualPosition.value &&
    (next.left !== manualPosition.value.left || next.top !== manualPosition.value.top)
  )
    manualPosition.value = next;
  if (
    !guidePosition.value ||
    next.left !== guidePosition.value.left ||
    next.top !== guidePosition.value.top
  )
    guidePosition.value = next;
}

function resetGuide() {
  manualPosition.value = undefined;
  roomCheck = '';
}
function startDrag(event: PointerEvent) {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !guide.value ||
    !(event.target instanceof Element) ||
    !event.target.closest('[data-tutorial-drag]') ||
    event.target.closest('button')
  )
    return;
  const { left, top } = guide.value.getBoundingClientRect();
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, start: { left, top } };
  guide.value.setPointerCapture(event.pointerId);
  event.preventDefault();
}
function moveDrag(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId || !guide.value) return;
  manualPosition.value = fitPoint(
    {
      left: drag.start.left + event.clientX - drag.x,
      top: drag.start.top + event.clientY - drag.y,
    },
    guide.value.offsetWidth,
    guide.value.offsetHeight,
  );
  guidePosition.value = manualPosition.value;
}
function stopDrag(event: PointerEvent) {
  if (drag?.pointerId === event.pointerId) drag = null;
}
function resetFromHandle(event: MouseEvent) {
  if (
    event.target instanceof Element &&
    (event.target === guide.value || event.target.closest('[data-tutorial-drag]')) &&
    !event.target.closest('button')
  )
    resetGuide();
}
function moveWithKeys(event: KeyboardEvent) {
  if (!(event.target instanceof Element) || !event.target.closest('.tutorial-grip') || !guide.value)
    return;
  if (event.key === 'Home') {
    event.preventDefault();
    resetGuide();
    return;
  }
  const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
  const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
  if (!dx && !dy) return;
  event.preventDefault();
  const { left, top } = guide.value.getBoundingClientRect();
  const distance = event.shiftKey ? 40 : 10;
  manualPosition.value = fitPoint(
    { left: left + dx * distance, top: top + dy * distance },
    guide.value.offsetWidth,
    guide.value.offsetHeight,
  );
}

function headerBottom(element: HTMLElement) {
  return element.closest('.topbar')
    ? 0
    : (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0);
}
function centerTarget(element: HTMLElement) {
  element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const top = headerBottom(element) + 8;
  const box = element.getBoundingClientRect();
  if (box.top < top && box.height < window.innerHeight - top - 8 && !element.closest('.topbar'))
    window.scrollBy({ top: box.top - top, behavior: 'instant' });
}

function update() {
  const step = game.tutorial;
  const anchor = step && anchors.get(step);
  const next =
    step === lastStep && target?.isConnected
      ? target
      : props.encounter
        ? document.querySelector<HTMLElement>('.dust-dialog--guided')
        : anchor
          ? document.querySelector<HTMLElement>(`[data-tutorial-target="${anchor}"]`)
          : null;
  if (step !== lastStep) {
    resetGuide();
    drag = null;
  }
  if (step !== lastStep || next !== target || centerRequested) {
    lastStep = step;
    target = next;
    centerRequested = false;
    if (target && !props.encounter) centerTarget(target);
  }
  if (target) {
    let box = target.getBoundingClientRect();
    const header = props.encounter ? 0 : headerBottom(target);
    // The router and responsive layout can restore the page scroll after the first measurement.
    if (!props.encounter && (box.bottom < header + 8 || box.top > window.innerHeight - 8)) {
      centerTarget(target);
      box = target.getBoundingClientRect();
    }
    const markerLabel = target
      .querySelector<HTMLElement>('[data-tutorial-label]')
      ?.getBoundingClientRect();
    if (markerLabel) {
      const left = Math.min(box.left, markerLabel.left);
      const top = Math.min(box.top, markerLabel.top);
      box = new DOMRect(
        left,
        top,
        Math.max(box.right, markerLabel.right) - left,
        Math.max(box.bottom, markerLabel.bottom) - top,
      );
    }
    const left = Math.max(3, box.left - 4);
    const top = Math.max(3, header, box.top - 4);
    const width = Math.max(0, Math.min(window.innerWidth - 3, box.right + 4) - left);
    const height = Math.max(0, Math.min(window.innerHeight - 3, box.bottom + 4) - top);
    const prior = bounds.value;
    if (width && height) {
      if (
        !prior ||
        prior.left !== left ||
        prior.top !== top ||
        prior.width !== width ||
        prior.height !== height
      )
        bounds.value = { left, top, width, height };
      arrowBelow.value = top < 60;
      const pointer = target.querySelector<HTMLElement>('[data-tutorial-pointer]');
      if (pointer) {
        const pointerBox = pointer.getBoundingClientRect();
        arrowLeft.value = `${pointerBox.left + pointerBox.width / 2 - left}px`;
      } else arrowLeft.value = '50%';
    } else bounds.value = undefined;
  } else {
    bounds.value = undefined;
  }
  updateGuidePosition(bounds.value);
  if (bounds.value && guide.value && guidePosition.value && !props.encounter) {
    const arrowX =
      bounds.value.left +
      (arrowLeft.value === '50%' ? bounds.value.width / 2 : parseFloat(arrowLeft.value));
    const { left, top } = guidePosition.value;
    if (
      arrowX >= left &&
      arrowX <= left + guide.value.offsetWidth &&
      top < bounds.value.top &&
      top + guide.value.offsetHeight > bounds.value.top - 50
    )
      arrowBelow.value = true;
  }
  frame = requestAnimationFrame(update);
}

const spotlightStyle = computed(() => {
  const box = bounds.value;
  return box
    ? {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
      }
    : {};
});

function allowed(node: EventTarget | null) {
  if (!(node instanceof Node)) return false;
  return (
    !!guide.value?.contains(node) ||
    (interactive.value && !!target?.contains(node)) ||
    (node instanceof Element && !!node.closest('[data-tutorial-skip]'))
  );
}
function protectPointer(event: Event) {
  if (allowed(event.target)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}
function focusable(root?: HTMLElement | null) {
  if (!root) return [];
  const selector =
    'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
  return [
    ...(root.matches(selector) ? [root] : []),
    ...root.querySelectorAll<HTMLElement>(selector),
  ].filter((element) => element.getClientRects().length > 0);
}
function focusTargets() {
  if (document.querySelector('.journey'))
    return focusable(document.querySelector<HTMLElement>('.journey'));
  return [...focusable(interactive.value ? target : null), ...focusable(guide.value)];
}
function protectKeyboard(event: KeyboardEvent) {
  if (event.key === 'Tab') {
    const items = focusTargets();
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next =
      current === -1
        ? event.shiftKey
          ? items.length - 1
          : 0
        : (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next]?.focus({ preventScroll: true });
  } else if (!allowed(event.target) && ['Enter', ' ', 'Escape'].includes(event.key)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
function protectFocus(event: FocusEvent) {
  if (!allowed(event.target)) focusTargets()[0]?.focus({ preventScroll: true });
}
function recenter() {
  centerRequested = true;
  roomCheck = '';
}

onMounted(() => {
  update();
  document.addEventListener('pointerdown', protectPointer, true);
  document.addEventListener('click', protectPointer, true);
  document.addEventListener('keydown', protectKeyboard, true);
  document.addEventListener('focusin', protectFocus, true);
  window.addEventListener('resize', recenter);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  document.removeEventListener('pointerdown', protectPointer, true);
  document.removeEventListener('click', protectPointer, true);
  document.removeEventListener('keydown', protectKeyboard, true);
  document.removeEventListener('focusin', protectFocus, true);
  window.removeEventListener('resize', recenter);
  modalLayout?.style.removeProperty('--tutorial-guide-width');
  modalLayout?.style.removeProperty('--tutorial-guide-height');
  if (lastStep === 'finish' && !game.tutorial) window.scrollTo({ top: 0, behavior: 'instant' });
});
</script>

<template>
  <Teleport to="body" :disabled="encounter">
    <div
      v-if="game.tutorial"
      class="tutorial-layer"
      :class="{ 'tutorial-layer--encounter': encounter }"
    >
      <div v-if="bounds && !encounter" class="tutorial-spotlight" :style="spotlightStyle">
        <div
          class="tutorial-pointer"
          :style="{ left: arrowLeft }"
          :class="{ 'tutorial-pointer--below': arrowBelow }"
        >
          <TutorialArrow />
        </div>
      </div>
      <div v-else-if="!encounter" class="tutorial-shade" />
      <div
        ref="guide"
        class="tutorial-panel"
        :style="
          guidePosition
            ? { left: `${guidePosition.left}px`, top: `${guidePosition.top}px` }
            : { visibility: 'hidden' }
        "
        @pointerdown="startDrag"
        @pointermove="moveDrag"
        @pointerup="stopDrag"
        @pointercancel="stopDrag"
        @lostpointercapture="stopDrag"
        @dblclick="resetFromHandle"
        @keydown="moveWithKeys"
      >
        <TutorialGuide :step="game.tutorial" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tutorial-layer {
  position: fixed;
  inset: 0;
  z-index: 3000;
  pointer-events: none;
}
:global(.q-dialog__inner > .tutorial-layer--encounter) {
  max-height: none !important;
  overflow: visible;
  pointer-events: none;
  border-radius: 0;
}
.tutorial-shade {
  position: absolute;
  inset: 0;
  background: #000a;
}
.tutorial-spotlight {
  position: absolute;
  border-radius: 5px;
  border: 2px solid #e8b453;
  box-shadow:
    0 0 0 9999px #000a,
    0 0 13px #f4b24f88;
}
.tutorial-pointer {
  position: absolute;
  left: 50%;
  top: -47px;
  transform: translateX(-50%);
}
.tutorial-pointer--below {
  top: auto;
  bottom: -47px;
  transform: translateX(-50%) rotate(180deg);
}
.tutorial-panel {
  pointer-events: auto;
  position: absolute;
  width: min(560px, calc(100% - 24px));
  max-height: calc(100dvh - 24px);
}
@media (min-width: 960px) {
  .tutorial-layer--encounter .tutorial-panel {
    width: min(560px, calc(100% - 504px));
  }
}
@media (max-width: 959px) {
  .tutorial-layer--encounter .tutorial-panel {
    max-height: 42dvh;
    overflow-y: auto;
  }
}
</style>
