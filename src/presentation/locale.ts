import { ref } from 'vue';

// Keep the selection independent of catalog reloads during translation work.
export type Locale = 'en-US' | 'bg-BG';
export const locale = ref<Locale>('en-US');
