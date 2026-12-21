<script setup lang="ts">
import { computed } from 'vue';
import { EQUIPMENT, type EquipmentItem } from 'data/equipment';

const props = defineProps<{ item: EquipmentItem; empty?: boolean }>();
const position = computed(() => {
  const index = EQUIPMENT.findIndex((item) => item.id === props.item.id);
  return `${(index % 3) * 50}% ${(Math.floor(index / 3) / 3) * 100}%`;
});
</script>

<template>
  <div
    class="equipment-art"
    :class="{ 'is-empty': empty }"
    :style="{ backgroundPosition: position }"
    aria-hidden="true"
  />
</template>

<style scoped>
.equipment-art {
  aspect-ratio: 4 / 3;
  background-color: #111;
  background-image: url('../../assets/equipment/items.webp');
  background-size: 300% 400%;
  background-repeat: no-repeat;
  border: 1px solid var(--stroke-2);
  min-width: 0;
}
.equipment-art.is-empty {
  opacity: 0.28;
  filter: grayscale(1);
}
</style>
