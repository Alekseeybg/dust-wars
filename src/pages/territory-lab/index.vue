<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import LanguagePicker from 'components/LanguagePicker.vue';
import { t } from 'src/presentation/i18n';
import TerritoryInk from './TerritoryInk.vue';
import { territories, neighbors } from './geometry';
import Architecture from './Architecture.vue';
import MapViewport from './MapViewport.vue';
import SiteMarkers from './SiteMarkers.vue';
import Harbor from './Harbor.vue';

const factions = [
  { id: 'player', name: 'Your organization', color: '#c49a50' },
  { id: 'rivalA', name: 'Rival A', color: '#a14c51' },
  { id: 'rivalB', name: 'Rival B', color: '#428479' },
  { id: 'free', name: 'Independent', color: '#777c7d' },
] as const;
type Owner = (typeof factions)[number]['id'];
const initial: Record<string, Owner> = {
  'bk-01': 'player',
  'bk-02': 'player',
  'bk-03': 'rivalA',
  'bk-04': 'rivalA',
  'bk-05': 'rivalA',
  'bk-06': 'player',
  'bk-07': 'rivalB',
  'bk-08': 'rivalB',
  'bk-09': 'free',
  'bk-10': 'free',
};
function initialOwners() {
  return Object.fromEntries(
    territories.map((area) => [area.id, initial[area.id] ?? 'free']),
  ) as Record<string, Owner>;
}
const owners = ref(initialOwners());
const defaultSelection = territories.find((area) => area.id === 'bk-04') ?? territories[0]!;
const selected = ref(defaultSelection.id);
const hovered = ref('');
const showControl = ref(true);
const showSites = ref(false);
const viewport = useTemplateRef<InstanceType<typeof MapViewport>>('viewport');
function visit(id: string) {
  selected.value = id;
  viewport.value?.focus(id);
}
const active = computed(() => territories.find((area) => area.id === selected.value)!);
const adjacent = computed(() =>
  territories.filter((area) => neighbors.get(selected.value)?.includes(area.id)),
);
const initialContests = ['bk-04', 'bk-09'];
const contested = ref(new Set(initialContests));
function toggleContest() {
  const id = selected.value;
  if (contested.value.has(id)) contested.value.delete(id);
  else contested.value.add(id);
}
// Peel back the previous fill above the new owner. Older passes stay on top
// so a second assignment can start before the first one reaches the far edge.
const paint = ref<{ id: number; area: typeof active.value; color: string }[]>([]);
let passId = 0;
function toggleControl() {
  paint.value = [];
  showControl.value = !showControl.value;
}

function assignOwner(owner: Owner) {
  const { id } = active.value;
  if (owners.value[id] === owner) return;
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    paint.value.unshift({ id: ++passId, area: active.value, color: faction(id).color });
  }
  owners.value[id] = owner;
}

function finishPass(id: number) {
  paint.value = paint.value.filter((pass) => pass.id !== id);
}

function reset() {
  paint.value = [];
  viewport.value?.reset();
  showControl.value = true;
  showSites.value = false;
  owners.value = initialOwners();
  selected.value = defaultSelection.id;
  contested.value = new Set(initialContests);
}
function faction(id: string) {
  return factions.find((f) => f.id === owners.value[id])!;
}
</script>
<template>
  <main class="lab">
    <header>
      <div class="wordmark">POWER ABOVE ALL</div>
      <div class="tag">{{ t('Map lab') }}</div>
      <LanguagePicker /><router-link class="btn" to="/map">{{ t('Travel') }}</router-link>
    </header>
    <div class="layout">
      <section class="chart">
        <div class="bar">
          <h1>{{ t('Brooklyn') }}</h1>
          <div class="overlays">
            <button class="btn" :aria-pressed="showControl" @click="toggleControl">
              {{ t('Ownership') }}
            </button>
            <button
              class="btn"
              :aria-pressed="showSites"
              :title="t('Businesses and properties')"
              @click="showSites = !showSites"
            >
              {{ t('Places') }}
            </button>
          </div>
        </div>
        <MapViewport ref="viewport" :selected="selected">
          <Architecture />
          <Harbor />
          <TerritoryInk
            :active="active"
            :hovered="hovered"
            :owners="owners"
            :contested="contested"
            :show-control="showControl"
          >
            <polygon
              v-for="area in territories"
              :key="area.id"
              class="area"
              :class="{ painting: paint.some((pass) => pass.area.id === area.id) }"
              :points="area.points"
              :fill="showControl ? faction(area.id).color : '#9d9281'"
              :data-id="area.id"
              @pointerenter="hovered = area.id"
              @pointerleave="hovered = ''"
              @click="selected = area.id"
              @dblclick.prevent="visit(area.id)"
              role="button"
              tabindex="0"
              :aria-pressed="selected === area.id"
              :aria-label="
                showControl ? t(area.name) + ', ' + t(faction(area.id).name) : t(area.name)
              "
              @keydown.enter.prevent="selected = area.id"
              @keydown.space.prevent="selected = area.id"
              @focus="hovered = area.id"
              @blur="hovered = ''"
            />
            <polygon
              v-for="pass in paint"
              :key="pass.id"
              :points="pass.area.points"
              :fill="pass.color"
              class="map-paint"
              pointer-events="none"
              aria-hidden="true"
              @animationend="finishPass(pass.id)"
              @animationcancel="finishPass(pass.id)"
            />
          </TerritoryInk>
          <g pointer-events="none">
            <use href="#suspension" />
            <g v-for="area in territories" :key="area.id">
              <g :transform="'translate(' + area.art + ') scale(' + area.artWidth / 100 + ')'">
                <use href="#cast-shadow" />
                <use :href="'#' + area.cluster" x="-50" y="-68" width="100" height="68" />
              </g>
              <text
                :x="area.label[0]"
                :y="area.label[1]"
                class="place"
                :class="{ compact: area.id === 'bk-07' || area.id === 'bk-04' }"
              >
                {{ t(area.name) }}
              </text>
              <text :x="area.label[0]" :y="area.label[1]" dy="7" class="number">
                {{ area.id.slice(-2) }}
              </text>
            </g>
          </g>
          <SiteMarkers v-if="showSites" @select="visit" />
        </MapViewport>
        <footer v-if="showControl">
          <span v-for="f in factions" :key="f.id"
            ><i :style="{ background: f.color }" />{{ t(f.name) }}
            <b>{{ Object.values(owners).filter((owner) => owner === f.id).length }}</b></span
          >
        </footer>
        <footer v-else>
          {{ t('Ownership is hidden. Select a territory to explore Brooklyn.') }}
        </footer>
      </section>
      <aside>
        <div class="bar">
          <h2>{{ t('Territory') }}</h2>
          <span class="mono">{{ selected.toUpperCase() }}</span>
        </div>
        <div class="portrait">
          <h3>{{ t(active.name) }}</h3>
          <p>{{ t(active.kind) }} · {{ t('Brooklyn') }}</p>
        </div>
        <div class="details">
          <template v-if="showControl">
            <h4>{{ t('Assign control') }}</h4>
            <button
              v-for="f in factions"
              :key="f.id"
              class="btn owner"
              :aria-pressed="owners[selected] === f.id"
              @click="assignOwner(f.id)"
            >
              <i :style="{ background: f.color }" />{{ t(f.name)
              }}<span v-if="owners[selected] === f.id">✓</span>
            </button>
            <button
              class="btn owner contested"
              :aria-pressed="contested.has(selected)"
              @click="toggleContest"
            >
              <i />{{ t('Contested') }}<span>{{ contested.has(selected) ? '✓' : '−' }}</span>
            </button>
          </template>
          <button v-else class="btn focus" @click="visit(selected)">
            {{ t('Focus selected territory') }}
          </button>
          <h4>{{ t('Adjacent territories') }}</h4>
          <div class="near">
            <button class="btn" v-for="area in adjacent" :key="area.id" @click="visit(area.id)">
              {{ t(area.name) }}
            </button>
          </div>
          <button class="btn reset" @click="reset">↺ {{ t('Reset demo') }}</button>
        </div>
      </aside>
    </div>
  </main>
</template>
<style scoped lang="scss">
.lab {
  max-width: var(--shell-width);
  margin: auto;
  padding: 0 20px 24px;
  --header-stroke: var(--stroke-2);
}
header,
.bar,
footer,
footer span {
  display: flex;
  align-items: center;
}
header {
  gap: 16px;
  min-height: 84px;
}
.wordmark,
h1,
h2,
h4,
.tag {
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.wordmark {
  color: #f4c578;
  font-size: var(--fs-md);
}
.tag {
  margin-right: auto;
  border-left: 1px solid var(--stroke-2);
  padding-left: 16px;
  font-size: var(--fs-note);
  color: var(--muted);
}
header a {
  padding: 10px 16px;
  text-decoration: none;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(315px, 24vw, 390px);
  gap: 16px;
  align-items: start;
}
aside,
.chart {
  background: var(--bg-panel);
  border: 1px solid var(--stroke-2);
  border-radius: 12px;
  overflow: hidden;
}
.bar {
  padding: 18px 22px;
  justify-content: space-between;
  background: linear-gradient(#1b1b1b, #101010);
  border-bottom: 1px solid var(--stroke-2);
  gap: 8px;
}
h1,
h2,
h3,
p {
  line-height: 1.2;
  margin: 0;
}
h1,
h2 {
  color: #efb45e;
  font-size: var(--fs-md);
}
.bar span {
  font-size: var(--fs-control);
  color: var(--muted);
}

.overlays {
  display: flex;
  gap: 6px;
}
.overlays .btn {
  min-height: 34px;
  padding-inline: 12px;
}
.overlays button[aria-pressed='true'] {
  color: #ffda8f;
  border-color: var(--gold);
}
.focus {
  margin-top: 16px;
  min-height: 40px;
}
.area {
  cursor: pointer;
  outline: none;
}
@media (prefers-reduced-motion: no-preference) {
  .area:not(.painting) {
    transition: fill 0.55s;
  }
}

.area:focus-visible {
  stroke: #fff;
  stroke-width: 10;
}
.place,
.number {
  fill: #fff2d6;
  stroke: #141319;
  stroke-width: calc(5px * var(--detail-scale));
  paint-order: stroke;
  stroke-linejoin: round;
  text-anchor: middle;
  font-weight: 800;
  font-size: calc(18px * var(--detail-scale));
}
.place.compact {
  font-size: calc(15px * var(--detail-scale));
}
.number {
  display: none;
}
footer {
  padding: 18px;
  gap: 12px 26px;
  justify-content: center;
  flex-wrap: wrap;
  border-top: 1px solid var(--stroke-2);
  font-size: var(--fs-control);
}
footer span {
  gap: 8px;
}
i {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 1px solid #ffffff36;
  border-radius: 3px;
}
b {
  color: #fff3dd;
}
.portrait {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: clamp(170px, 21vh, 235px);
  padding: 14px 22px;
  background:
    linear-gradient(transparent 27%, #0c0c0c99 60%, var(--bg-panel) 98%),
    url('./skyline.png') center top / cover;
  text-shadow: 0 2px 6px #000;
}
.portrait p {
  color: #e3cfad;
}
.details > h4:first-child {
  margin-top: 0;
}
.details {
  padding: 10px 22px 22px;
}
h3 {
  font-weight: 750;
  color: #f6eee1;
  font-size: clamp(23px, 1.65vw, 31px);
  letter-spacing: -0.03em;
}
p {
  color: var(--muted);
  font-size: var(--fs-control);
  margin-top: 7px;
}
h4 {
  line-height: 1.3;
  display: block;
  margin: 26px 0 11px;
  color: var(--gold-soft);
  font-size: var(--fs-note);
}
.owner,
.reset {
  width: 100%;
  min-height: 44px;
  font-size: var(--fs-sm);
  padding: 10px 14px;
}
.owner {
  justify-content: flex-start;
  gap: 12px;
  margin-bottom: 7px;
}
.owner span {
  margin-left: auto;
}
.owner[aria-pressed='true'] {
  color: #ffda8f;
  border-color: var(--gold);
  background: #ffffff0b;
}
.contested {
  margin-top: 16px;
}
.contested i {
  background: repeating-linear-gradient(120deg, #c59e63 0 2px, #111 2px 5px);
}
.near {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.near button {
  padding: 9px;
  font-size: var(--fs-detail);
}
.reset {
  margin-top: 28px;
  color: var(--gold-soft);
}
@media (min-width: 1101px) and (max-height: 850px) {
  .portrait {
    height: 130px;
    padding: 8px 16px;
  }
  header {
    min-height: 64px;
  }
  .bar,
  footer {
    padding-block: 12px;
  }

  .details {
    padding: 16px;
  }
  .owner,
  .reset {
    min-height: 38px;
    padding-block: 8px;
  }
  h4,
  .reset {
    margin-top: 16px;
  }
}
@media (max-width: 1100px) {
  .portrait {
    height: 132px;
    padding: 10px 16px;
    background-position: center 42%;
  }
  .layout {
    grid-template-columns: 1fr;
  }

  .details {
    padding: 16px;
  }
}
@media (max-width: 720px) {
  .lab {
    padding: 0 8px 16px;
  }
  .tag,
  header a {
    display: none;
  }
  header {
    min-height: 62px;
    justify-content: space-between;
    gap: 4px;
  }
  .wordmark {
    font-size: 14px;
  }
  .bar,
  footer {
    padding: 12px;
  }
  .bar span {
    font-size: 12px;
  }
  h1,
  h2 {
    font-size: 15px;
  }
  .place {
    display: none;
  }
  .number {
    display: block;
    font-size: 32px;
  }
  .overlays .btn {
    font-size: 12px;
    padding-inline: 7px;
  }
  footer:has(span) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    font-size: 12px;
    gap: 8px;
  }
  footer span {
    gap: 4px;
  }
}
</style>
