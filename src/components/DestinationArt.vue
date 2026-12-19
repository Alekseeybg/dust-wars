<script setup lang="ts">
import type { CityId } from 'types';
import bronx from 'src/assets/destinations/bronx.jpg';
import harlem from 'src/assets/destinations/harlem.jpg';
import manhattan from 'src/assets/destinations/manhattan.jpg';
import queens from 'src/assets/destinations/queens.jpg';
import longisland from 'src/assets/destinations/longisland.jpg';
import brooklyn from 'src/assets/destinations/brooklyn.jpg';
import coney from 'src/assets/destinations/coney.jpg';
import staten from 'src/assets/destinations/staten.jpg';
import jersey from 'src/assets/destinations/jersey.jpg';

defineProps<{ city: CityId }>();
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
  <div
    class="destination-art"
    aria-hidden="true"
    :style="{ backgroundImage: 'url(' + scenes[city] + ')' }"
  />
</template>
<style scoped>
.destination-art {
  aspect-ratio: 1.5;
  background: center / cover no-repeat;
}
</style>
