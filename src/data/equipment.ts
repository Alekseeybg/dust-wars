export const EQUIPMENT_CATEGORIES = [
  { id: 'cargo', name: 'Cargo capacity' },
  { id: 'protection', name: 'Protection' },
  { id: 'communication', name: 'Communication' },
  { id: 'travel', name: 'Travel' },
] as const;

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number]['id'];

export const EQUIPMENT_VENDORS = [
  { city: 'harlem', name: 'Street outfitter', reputation: 15, debtFree: false },
  { city: 'queens', name: 'Electronics and transport shop', reputation: 35, debtFree: false },
  { city: 'jersey', name: 'Dockside supplier', reputation: 60, debtFree: false },
  { city: 'manhattan', name: 'Private supplier', reputation: 100, debtFree: true },
] as const;

export type VendorId = (typeof EQUIPMENT_VENDORS)[number]['city'];

type ItemDefinition = {
  id: string;
  name: string;
  category: EquipmentCategory;
  vendor: VendorId;
  price: number;
  tier: number;
  benefit: number;
};

export const EQUIPMENT = [
  {
    id: 'shoulderBag',
    name: 'Reinforced shoulder bag',
    category: 'cargo',
    vendor: 'harlem',
    price: 1200,
    tier: 1,
    benefit: 50,
  },
  {
    id: 'courierBag',
    name: 'Large courier bag',
    category: 'cargo',
    vendor: 'jersey',
    price: 2800,
    tier: 2,
    benefit: 60,
  },
  {
    id: 'cargoKit',
    name: 'Heavy-duty cargo kit',
    category: 'cargo',
    vendor: 'manhattan',
    price: 6500,
    tier: 3,
    benefit: 80,
  },
  {
    id: 'jacket',
    name: 'Reinforced jacket',
    category: 'protection',
    vendor: 'harlem',
    price: 250,
    tier: 1,
    benefit: 2,
  },
  {
    id: 'vest',
    name: 'Protective vest',
    category: 'protection',
    vendor: 'jersey',
    price: 750,
    tier: 2,
    benefit: 4,
  },
  {
    id: 'heavyVest',
    name: 'Heavy protective vest',
    category: 'protection',
    vendor: 'manhattan',
    price: 1800,
    tier: 3,
    benefit: 6,
  },
  {
    id: 'handset',
    name: 'Basic handset',
    category: 'communication',
    vendor: 'queens',
    price: 500,
    tier: 1,
    benefit: 0,
  },
  {
    id: 'contactHandset',
    name: 'Contact handset',
    category: 'communication',
    vendor: 'jersey',
    price: 1250,
    tier: 2,
    benefit: 1,
  },
  {
    id: 'privateHandset',
    name: 'Private contact handset',
    category: 'communication',
    vendor: 'manhattan',
    price: 3000,
    tier: 3,
    benefit: 2,
  },
  {
    id: 'transitPass',
    name: 'Discount transit pass',
    category: 'travel',
    vendor: 'queens',
    price: 300,
    tier: 1,
    benefit: 20,
  },
  {
    id: 'carMembership',
    name: 'Car service membership',
    category: 'travel',
    vendor: 'jersey',
    price: 650,
    tier: 2,
    benefit: 35,
  },
  {
    id: 'privateDriver',
    name: 'Private driver arrangement',
    category: 'travel',
    vendor: 'manhattan',
    price: 1800,
    tier: 3,
    benefit: 50,
  },
] as const satisfies readonly ItemDefinition[];

export type EquipmentItem = (typeof EQUIPMENT)[number];
export type EquipmentId = EquipmentItem['id'];

export function getEquipment(id: EquipmentId) {
  const item = EQUIPMENT.find((entry) => entry.id === id);
  if (!item) throw new Error('Invalid equipment ID');
  return item;
}

export const EQUIPMENT_RESALE_RATE = 0.35;
export const RUMOR_REQUEST_INTERVAL = 3;
export const RUMOR_BASE_PRICE = 15;
