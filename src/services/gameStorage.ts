import { restoreCampaign, SAVE_VERSION, type CampaignSave } from './campaignSave';
const SAVE_KEY = 'dust-wars:save';

export function saveGame(save: CampaignSave): void {
  try {
    const payload = { version: SAVE_VERSION, ...save };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('[dust-wars] save failed', err);
  }
}

export function loadGame(): CampaignSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return restoreCampaign(JSON.parse(raw) as CampaignSave & { version: number });
  } catch (err) {
    console.warn('[dust-wars] load failed', err);
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    console.warn('[dust-wars] clear failed', err);
  }
}
