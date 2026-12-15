<script setup lang="ts">
import { watch } from 'vue';
import { locale } from 'src/presentation/locale';
import { readLanguage, saveLanguage } from 'src/services/languagePreference';
locale.value = readLanguage();
watch(
  locale,
  (value, previous) => {
    document.documentElement.lang = value;
    if (previous) saveLanguage(value);
  },
  { immediate: true, flush: 'sync' },
);
</script>

<template>
  <router-view />
</template>
