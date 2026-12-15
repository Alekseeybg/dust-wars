import { computed } from 'vue';
import { locale, type Locale } from './locale';
import type en from '../../locales/en-US.json';
import bg from '../../locales/bg-BG.json' with { type: 'json' };

type Messages = Readonly<Record<string, string>>;
const translations: Record<Locale, Messages> = {
  'en-US': {},
  'bg-BG': bg satisfies Record<keyof typeof en, string>,
};
const messages = computed(() => translations[locale.value]);
const plurals = computed(() => new Intl.PluralRules(locale.value));

export function t(source: string, values: Record<string, string | number> = {}) {
  const template = Object.hasOwn(messages.value, source)
    ? (messages.value[source] ?? source)
    : source;
  return template.replace(/\{(\w+)\}/g, (token: string, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : token,
  );
}

export function plural(count: number, single: string, multiple: string) {
  const category = plurals.value.select(count);
  const variant = multiple + '.' + category;
  return t(messages.value[variant] ? variant : category === 'one' ? single : multiple, { count });
}
