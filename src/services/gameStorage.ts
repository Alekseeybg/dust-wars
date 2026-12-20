import { restoreCampaign, SAVE_VERSION, type CampaignSave } from './campaignSave';

export const SAVE_KEY = 'dust-wars:save';
export type SaveStatus = 'empty' | 'ready' | 'invalid' | 'unsupported' | 'unavailable';
export type SaveProblem = 'busy' | 'changed' | 'failed';
type Snapshot = { status: SaveStatus; campaign?: CampaignSave };

// The exact string also identifies legacy saves without a revision.
export function campaignSlot() {
  let snapshot: string | null = null;
  let revision = 0;
  let release: (() => void) | undefined;

  function read(): Snapshot {
    try {
      snapshot = localStorage.getItem(SAVE_KEY);
    } catch {
      return { status: 'unavailable' };
    }
    revision = 0;
    if (snapshot === null) return { status: 'empty' };
    try {
      const file = JSON.parse(snapshot);
      if (
        Number.isSafeInteger(file?.version) &&
        file.version !== 3 &&
        file.version !== SAVE_VERSION
      )
        return { status: 'unsupported' };
      const campaign = restoreCampaign(file);
      if (!campaign) return { status: 'invalid' };
      if (Number.isSafeInteger(file.revision)) revision = file.revision;
      return { status: 'ready', campaign };
    } catch {
      return { status: 'invalid' };
    }
  }

  function check(): SaveProblem | null {
    try {
      return localStorage.getItem(SAVE_KEY) === snapshot ? null : 'changed';
    } catch {
      return 'failed';
    }
  }

  // Hold the writer lock during play so ordinary actions can still save synchronously.
  async function claim(): Promise<SaveProblem | null> {
    if (!release && navigator.locks) {
      const result = await new Promise<SaveProblem | null>((resolve) => {
        void navigator.locks
          .request(SAVE_KEY, { ifAvailable: true }, (lock) => {
            if (!lock) {
              resolve('busy');
              return;
            }
            return new Promise<void>((unlock) => {
              release = unlock;
              resolve(null);
            });
          })
          .catch(() => resolve('failed'));
      });
      if (result) return result;
    }
    const problem = check();
    if (problem) close();
    return problem;
  }

  function close() {
    release?.();
    release = undefined;
  }

  function write(save: CampaignSave): SaveProblem | null {
    const problem = check();
    if (problem) return problem;
    try {
      const payload = JSON.stringify({ version: SAVE_VERSION, revision: revision + 1, ...save });
      localStorage.setItem(SAVE_KEY, payload);
      snapshot = payload;
      revision++;
      return null;
    } catch {
      return 'failed';
    }
  }
  return { read, claim, write, close, check, backup: () => snapshot };
}
