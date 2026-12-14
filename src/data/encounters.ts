import type { CityId } from 'types';

// Percent per arrival, before heat. These are game balance values.
export const ENCOUNTER_CHANCE: Record<CityId, number> = {
  bronx: 21,
  harlem: 20,
  manhattan: 18,
  queens: 19,
  longisland: 16,
  brooklyn: 20,
  coney: 22,
  staten: 17,
  jersey: 24,
};

// Image positions refer to the two-column encounter illustration sheet.
export const ENCOUNTERS = {
  robbery: {
    title: 'Street robbery',
    scene: '0% 0%',
    story:
      'A figure steps out of the alley and demands your pocket money. A crowd is gathering at the corner.',
  },
  stranger: {
    title: 'Suspicious stranger',
    scene: '100% 0%',
    story:
      'A stranger offers you a stake in a deal. Double your money or lose your stake. He wants an answer now.',
  },
  crate: {
    title: 'Abandoned cargo',
    scene: '0% 25%',
    story:
      'A small crate sits under the tracks. Nobody is claiming it, but a face in an upstairs window is watching.',
  },
  checkpoint: {
    title: 'Police checkpoint',
    scene: '100% 25%',
    story:
      'Traffic stops under flashing lights. An officer waves you forward. The line behind you is getting restless.',
  },
  merchant: {
    title: 'Underground merchant',
    scene: '0% 50%',
    story:
      'A stallholder is packing up for the night. The last few grams are going for less than the local market price.',
  },
  rumors: {
    title: 'Market rumors',
    scene: '100% 50%',
    story:
      'A contact has word from another neighborhood. For a fee, they will tell you how three products compare with the local market today.',
  },
  clinic: {
    title: 'Night clinic',
    scene: '0% 75%',
    story: 'The last patient has gone home. The night nurse can still fit you in before closing.',
  },
  shift: {
    title: 'Dockside shift',
    scene: '100% 75%',
    story:
      'A foreman needs a spare pair of hands to finish unloading a truck. Cash on the spot, but your back will feel it.',
  },
  wallet: {
    title: 'Lost wallet',
    scene: '0% 100%',
    story:
      'A commuter drops a wallet on the pavement. There is cash inside. A shopkeeper is watching from the doorway.',
  },
  diner: {
    title: 'Late-night diner',
    scene: '100% 100%',
    story: 'The diner is almost empty. There is a hot meal left and a quiet booth in the back.',
  },
} as const;

export type EncounterId = keyof typeof ENCOUNTERS;
