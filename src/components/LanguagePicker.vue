<script setup lang="ts">
import { locale } from 'src/presentation/locale';
import { t } from 'src/presentation/i18n';
const languages = [
  { code: 'en-US', name: 'English' },
  { code: 'bg-BG', name: 'Български' },
] as const;
</script>
<template>
  <div class="languages" role="group" :aria-label="t('Language')">
    <button
      v-for="language in languages"
      :key="language.code"
      type="button"
      :lang="language.code"
      :aria-label="language.name"
      :title="language.name"
      :aria-pressed="locale === language.code"
      @click="locale = language.code"
    >
      <svg v-if="language.code === 'en-US'" viewBox="0 0 60 36" aria-hidden="true">
        <rect width="60" height="36" fill="#16366d" />
        <path d="M0 0l60 36M0 36 60 0" stroke="white" stroke-width="8" />
        <path
          d="M0 1.8 30 19.8M30 16.2 60 34.2M-3 36 27 18M33 18 63 0"
          stroke="#cf2339"
          stroke-width="3"
        />
        <path d="M30 0v36M0 18h60" stroke="white" stroke-width="12" />
        <path d="M30 0v36M0 18h60" stroke="#cf2339" stroke-width="7" />
      </svg>
      <svg v-else viewBox="0 0 60 36" aria-hidden="true">
        <path fill="white" d="M0 0h60v12H0z" />
        <path fill="#00966e" d="M0 12h60v12H0z" />
        <path fill="#d62612" d="M0 24h60v12H0z" />
      </svg>
    </button>
  </div>
</template>
<style scoped>
.languages {
  display: flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--header-stroke);
  border-radius: 8px;
  background: #0b0b0b;
  box-shadow: inset 0 1px 3px #0008;
}
button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 30px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 5px;
  cursor: pointer;
  transition:
    background var(--t-fast),
    border-color var(--t-fast);
}
svg {
  width: 23px;
  border-radius: 2px;
  box-shadow: 0 1px 3px #0009;
}
button:hover {
  background: #242424;
  border-color: var(--header-stroke);
}
button[aria-pressed='true'] {
  border-color: var(--header-amber);
  background: #292929;
}
button:focus-visible {
  outline: 2px solid var(--header-amber);
  outline-offset: 1px;
}
</style>
