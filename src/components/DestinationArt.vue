<script setup lang="ts">
import type { CityId } from 'types';
import bronx from 'src/assets/destinations/bronx.webp';
import harlem from 'src/assets/destinations/harlem.webp';
import manhattan from 'src/assets/destinations/manhattan.webp';
import queens from 'src/assets/destinations/queens.webp';
import longisland from 'src/assets/destinations/longisland.webp';
import brooklyn from 'src/assets/destinations/brooklyn.webp';
import coney from 'src/assets/destinations/coney.webp';
import staten from 'src/assets/destinations/staten.webp';
import jersey from 'src/assets/destinations/jersey.webp';

defineProps<{ city: CityId; priority?: boolean }>();
const scenes = {
  bronx,
  harlem,
  manhattan,
  queens,
  longisland,
  brooklyn,
  coney,
  staten,
  jersey,
} satisfies Record<CityId, string>;
</script>

<template>
  <img
    v-if="priority"
    :key="city"
    class="scene-art"
    :src="scenes[city]"
    fetchpriority="high"
    alt=""
  />
  <div
    v-else
    :key="city"
    class="destination-art scene-art"
    aria-hidden="true"
    :style="{ backgroundImage: 'url(' + scenes[city] + ')' }"
  />
</template>
<style scoped>
.destination-art {
  aspect-ratio: 1.5;
  background: center / cover no-repeat;
}
@media (prefers-reduced-motion: no-preference) {
  .scene-art {
    animation: art-arrive 460ms ease-out both;
  }
  @keyframes art-arrive {
    from {
      opacity: 0.6;
      filter: brightness(0.7);
    }
  }
}
</style>
