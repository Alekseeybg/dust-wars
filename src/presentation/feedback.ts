import type { Directive } from 'vue';

const activeEffects = new WeakMap<HTMLElement, Animation>();

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Retrigger a short effect on the existing element so interactive controls retain focus. */
export const vFeedback: Directive<HTMLElement, number | string | boolean> = {
  updated(element, { value, oldValue, modifiers }) {
    if (value === oldValue) return;
    activeEffects.get(element)?.cancel();
    if (reducedMotion()) return;
    const change = typeof value === 'number' && typeof oldValue === 'number' ? value - oldValue : 0;
    const direction = modifiers.inverse ? -change : change;
    const color = modifiers.gold || !direction ? '#e9bd73' : direction > 0 ? '#a4e890' : '#f78d82';
    const style = getComputedStyle(element);
    const animation = modifiers.surface
      ? element.animate(
          [
            { boxShadow: `inset 0 0 0 1px ${color}, inset 0 0 22px -8px ${color}` },
            { boxShadow: style.boxShadow },
          ],
          { duration: 520, easing: 'ease-out' },
        )
      : element.animate(
          [
            { color, textShadow: `0 0 10px ${color}` },
            { color: style.color, textShadow: style.textShadow },
          ],
          { duration: 460, easing: 'ease-out' },
        );
    activeEffects.set(element, animation);
  },
  beforeUnmount(element) {
    activeEffects.get(element)?.cancel();
    activeEffects.delete(element);
  },
};

function syncMeter(element: HTMLProgressElement) {
  const fill = `${(element.value / element.max) * 100}%`;
  if (element.style.getPropertyValue('--meter-fill') !== fill)
    element.style.setProperty('--meter-fill', fill);
}

/** Keep the native accessible value current while its visual fill eases into place. */
export const vMeter: Directive<HTMLProgressElement> = {
  mounted(element) {
    element.dataset.animatedMeter = '';
    syncMeter(element);
  },
  updated: syncMeter,
};
