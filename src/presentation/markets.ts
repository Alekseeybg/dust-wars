import { getDrug } from 'data/drugs';
import { MARKET_STORIES, type MarketStoryId } from 'data/marketStories';
import type { MarketEvent, DrugId } from 'types';
import { locale } from './locale';
import { t } from './i18n';
// Bulgarian common nouns take a lowercase initial in running text. ЛСД is an acronym.
export function productInSentence(id: DrugId) {
  const name = t(getDrug(id).name);
  return locale.value === 'bg-BG' && id !== 'acid' ? name.toLocaleLowerCase(locale.value) : name;
}

export function storyText(id: MarketStoryId | null, product?: DrugId) {
  return id
    ? t(MARKET_STORIES[id].headline, { product: product ? productInSentence(product) : '' })
    : t('The disruption has ended. Trading is back to normal.');
}
export function headline(event: MarketEvent) {
  return storyText(event.id, event.products[0]);
}
