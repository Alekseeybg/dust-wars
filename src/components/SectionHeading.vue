<script setup lang="ts">
import collectorUrl from 'src/assets/events/collector.webp';
import taxi from 'src/assets/market/taxi.webp';
import bag from 'src/assets/market/bag.webp';
import log from 'src/assets/market/log.webp';
import wallet from 'src/assets/events/wallet.webp';
const pictures = { taxi, bag, log, wallet, collector: collectorUrl };
defineProps<{
  title: string;
  subtitle?: string;
  titleId?: string;
  illustration?: keyof typeof pictures;
}>();
</script>

<template>
  <div
    class="section-heading"
    :data-art="illustration"
    :style="illustration ? { '--picture': 'url(' + pictures[illustration] + ')' } : undefined"
  >
    <div class="section-heading__titles">
      <h2 :id="titleId" class="section-heading__title">{{ title }}</h2>
      <span v-if="subtitle" class="section-heading__subtitle">
        <slot name="subtitle-icon" />
        {{ subtitle }}
      </span>
    </div>
    <div class="section-heading__action"><slot name="action" /></div>
  </div>
</template>

<style lang="scss" scoped>
.section-heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 86px;
  padding: 16px 18px;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.055), transparent 68%),
    linear-gradient(180deg, #1b1b1b, #121212 60%, var(--bg-panel));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.07),
    inset 0 -1px 0 rgba(0, 0, 0, 0.5);
}
.section-heading__titles {
  grid-column: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  text-align: center;
}
.section-heading__title {
  margin: 0;
  padding-left: 0.16em;
  color: #efb34f;
  font-size: var(--fs-md);
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.1;
  text-transform: uppercase;
}
.section-heading__subtitle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--muted);
  font-size: var(--fs-label);
  font-weight: 500;
  line-height: 1.2;
}
.section-heading__action {
  grid-column: 3;
  justify-self: end;
}
@media (max-width: 520px) {
  .section-heading {
    gap: 8px;
    padding: 10px 12px;
    min-height: 66px;
  }
}

.section-heading[data-art] {
  position: relative;
  isolation: isolate;
  display: flex;
  padding: 12px 18px;
  min-height: clamp(82px, 6.2vw, 104px);
  overflow: hidden;
  background: #080808;
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 0 auto;
    width: min(100%, 440px);
    z-index: -1;
    background:
      var(--print-grain),
      linear-gradient(90deg, #080808 0%, transparent 68%),
      var(--picture) right 35% / cover no-repeat;
  }
  &::after {
    content: '';
    position: absolute;
    pointer-events: none;
    inset: auto 0 0;
    height: 3px;
    mask: var(--brush);
    background: linear-gradient(90deg, transparent, var(--ember), transparent);
  }
  &[data-art='log'] {
    display: grid;
    min-height: 74px;
    &::before {
      inset: 0 auto 0 0;
      width: 46%;
      background:
        var(--print-grain),
        linear-gradient(270deg, #080808, transparent 85%),
        var(--picture) left 48% / cover no-repeat;
    }
    .section-heading__titles {
      align-items: center;
      &::before {
        inset: -10% -22%;
      }
    }
    .section-heading__action {
      position: relative;
    }
  }
  &[data-art='collector'] {
    &::before {
      width: min(72%, 320px);
      background-position:
        center,
        center,
        right 8%;
    }
  }
  &[data-art='wallet']::before {
    width: min(76%, 620px);
    background-position:
      center,
      center,
      right 76%;
  }
  .section-heading__titles {
    align-items: flex-start;
    &::before {
      content: '';
      position: absolute;
      z-index: -1;
      inset: -12% -25% -12% -50%;
      background: #080808e8;
      mask: var(--brush);
    }
    gap: 4px;
    text-shadow: 0 2px 3px #000;
    transform: rotate(-2deg);
  }
  .section-heading__title {
    font: 800 clamp(26px, 1.9vw, 34px)/1.08 var(--display);
    letter-spacing: 0.022em;
    padding: 0;
    color: var(--paper);
    text-shadow: var(--ink-shadow);
    transform: skewX(-9deg);
  }
  .section-heading__subtitle {
    color: #f3e7d0;
    font-size: var(--fs-detail);
  }
}
.section-heading[data-art]:not([data-art='log']) {
  min-height: clamp(62px, 4.65vw, 78px);
  padding-block: 8px;
}
@media (max-width: 1040px) {
  .section-heading[data-art='log'] {
    min-height: 70px;
  }
}
.section-heading--ink {
  display: flex;
  justify-content: center;
  position: relative;
  isolation: isolate;
  min-height: 76px;
  padding: 10px;
  background:
    linear-gradient(105deg, transparent 34%, #09090bef 46% 61%, transparent 84%), var(--dots),
    linear-gradient(116deg, #be3219, #ff8836 16%, #1b2233 32%, #08090d 65%, #293247);
  border-bottom: 3px solid #060607;
  &::before {
    content: '';
    position: absolute;
    inset: 5% 3%;
    background: #070709;
    mask: var(--brush);
    z-index: -1;
    transform: rotate(-1deg);
  }
}
.section-heading--ink .section-heading__action:empty {
  display: none;
}
.section-heading--ink .section-heading__titles {
  padding-inline: 8px;
  gap: 3px;
  transform: skew(-9deg) rotate(-1deg);
}
.section-heading--ink .section-heading__title {
  color: var(--paper);
  font: 800 clamp(28px, 2.2vw, 38px)/1 var(--display);
  letter-spacing: 0.035em;
  padding: 0;
  text-shadow: var(--ink-shadow);
}
.section-heading--ink .section-heading__subtitle {
  color: #ffab5c;
  font-weight: 700;
}
</style>
