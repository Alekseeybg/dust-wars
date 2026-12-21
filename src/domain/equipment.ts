import {
  EQUIPMENT,
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_VENDORS,
  EQUIPMENT_RESALE_RATE,
  getEquipment,
  type EquipmentCategory,
  type EquipmentId,
  type VendorId,
} from 'data/equipment';
import type { FailureCode, GameState, PlayerEquipment } from 'types';
import { totalHeld } from './cargo';
import { negotiatedCost } from './skills';
import { blockedAction } from './actions';
import { weeklyPayment } from './collections';
import { record } from './events';

export type EquipmentAction = 'buy' | 'sell' | 'equip' | 'unequip';
type Vendor = (typeof EQUIPMENT_VENDORS)[number];

export function newEquipment(baseCapacity: number): PlayerEquipment {
  return {
    baseCapacity,
    owned: {},
    equipped: { cargo: null, protection: null, communication: null, travel: null },
    vendors: [],
    lastRumorDay: null,
  };
}

export function vendorStatus(
  state: Pick<GameState, 'reputation' | 'debt' | 'visitedCities' | 'phase'>,
  vendor: Vendor,
) {
  if (
    state.reputation.points < vendor.reputation ||
    (vendor.debtFree && (state.debt > 0 || state.phase === 'survival'))
  )
    return 'locked';
  return state.visitedCities.includes(vendor.city) ? 'unlocked' : 'accessible';
}

export function availableVendors(
  state: Pick<GameState, 'reputation' | 'debt' | 'visitedCities' | 'phase'>,
) {
  return EQUIPMENT_VENDORS.filter((vendor) => vendorStatus(state, vendor) === 'unlocked').map(
    (vendor) => vendor.city,
  );
}

export function unlockEquipmentVendors(state: GameState) {
  for (const city of availableVendors(state)) {
    if (state.equipment.vendors.includes(city)) continue;
    state.equipment.vendors.push(city);
    record(state, { type: 'vendorUnlocked', city });
  }
}

export function localVendor(state: Pick<GameState, 'cityId' | 'equipment'>) {
  return EQUIPMENT_VENDORS.find(
    (vendor) => vendor.city === state.cityId && state.equipment.vendors.includes(vendor.city),
  );
}

export function equippedItem(state: { equipment?: PlayerEquipment }, category: EquipmentCategory) {
  const id = state.equipment?.equipped[category];
  return id ? getEquipment(id) : null;
}

export function equipmentBenefit(
  state: { equipment?: PlayerEquipment },
  category: EquipmentCategory,
) {
  return equippedItem(state, category)?.benefit ?? 0;
}

export function encounterReduction(state: { equipment?: PlayerEquipment }) {
  return equippedItem(state, 'travel')?.tier ?? 0;
}

export function effectiveCapacity(equipment: PlayerEquipment) {
  return Math.max(equipment.baseCapacity, equipmentBenefit({ equipment }, 'cargo'));
}

export function resaleValue(paid: number) {
  return Math.round(paid * EQUIPMENT_RESALE_RATE);
}

export function equipmentPlan(
  state: GameState,
  action: EquipmentAction,
  id: EquipmentId,
  reviewingCollection = false,
) {
  const item = getEquipment(id);
  const paid = state.equipment.owned[id];
  const active = state.equipment.equipped[item.category] === id;
  const amount =
    action === 'buy'
      ? negotiatedCost(state, item.price)
      : action === 'sell'
        ? resaleValue(paid ?? 0)
        : 0;
  const equipped = { ...state.equipment.equipped };
  if (action === 'equip') equipped[item.category] = id;
  if (active && (action === 'unequip' || action === 'sell')) equipped[item.category] = null;
  const capacity = effectiveCapacity({ ...state.equipment, equipped });
  const due = !!weeklyPayment(state)?.dueNow;
  const vendor = localVendor(state);
  let reason: FailureCode | '' = blockedAction(state);
  if (!reason && due && (action === 'buy' || !reviewingCollection)) reason = 'collection';
  if (!reason) {
    if (action === 'buy' && !state.equipment.vendors.includes(item.vendor)) reason = 'vendorLocked';
    else if (action === 'buy' && vendor?.city !== item.vendor) reason = 'vendorLocation';
    else if (action === 'sell' && !vendor) reason = 'vendorLocation';
    else if (action === 'buy' ? paid !== undefined : paid === undefined)
      reason = action === 'buy' ? 'equipmentOwned' : 'equipmentMissing';
    else if ((action === 'equip' && active) || (action === 'unequip' && !active))
      reason = 'equipmentEquipped';
    else if (action === 'buy' && amount > state.cash) reason = 'cash';
    else if (capacity < totalHeld(state.cargoLots)) reason = 'equipmentCapacity';
  }
  const cash = state.cash + (action === 'buy' ? -amount : amount);
  return { reason, amount, cash, capacity, equipped };
}

export function applyEquipment(
  state: GameState,
  action: EquipmentAction,
  id: EquipmentId,
  reviewingCollection = false,
) {
  if (
    !['buy', 'sell', 'equip', 'unequip'].includes(action) ||
    !EQUIPMENT.some((item) => item.id === id)
  )
    return null;
  const plan = equipmentPlan(state, action, id, reviewingCollection);
  if (plan.reason) return null;
  state.cash = plan.cash;
  if (action === 'buy') state.equipment.owned[id] = plan.amount;
  if (action === 'sell') delete state.equipment.owned[id];
  state.equipment.equipped = plan.equipped;
  state.capacity = plan.capacity;
  return { type: 'equipment' as const, action, id, amount: plan.amount, city: state.cityId };
}

export function validEquipment(state: GameState) {
  const equipment = state.equipment;
  if (
    !equipment ||
    !Number.isSafeInteger(equipment.baseCapacity) ||
    equipment.baseCapacity <= 0 ||
    !equipment.owned ||
    typeof equipment.owned !== 'object' ||
    Array.isArray(equipment.owned) ||
    !equipment.equipped ||
    typeof equipment.equipped !== 'object' ||
    Array.isArray(equipment.equipped) ||
    !Array.isArray(equipment.vendors)
  )
    return false;
  const owned = Object.entries(equipment.owned);
  if (
    !owned.every(
      ([id, price]) =>
        EQUIPMENT.some((item) => item.id === id && equipment.vendors.includes(item.vendor)) &&
        Number.isSafeInteger(price) &&
        price > 0,
    )
  )
    return false;
  if (
    Object.keys(equipment.equipped).length !== EQUIPMENT_CATEGORIES.length ||
    !EQUIPMENT_CATEGORIES.every(({ id }) => {
      const equipped = equipment.equipped[id];
      return (
        equipped === null ||
        (EQUIPMENT.some((item) => item.id === equipped && item.category === id) &&
          Object.hasOwn(equipment.owned, equipped))
      );
    })
  )
    return false;
  const vendors = availableVendors(state);
  if (
    equipment.vendors.length !== vendors.length ||
    new Set(equipment.vendors).size !== equipment.vendors.length ||
    !equipment.vendors.every((city: VendorId) => vendors.includes(city))
  )
    return false;
  return (
    (equipment.lastRumorDay === null ||
      (Number.isSafeInteger(equipment.lastRumorDay) &&
        equipment.lastRumorDay > 0 &&
        equipment.lastRumorDay <= state.day)) &&
    state.capacity === effectiveCapacity(equipment) &&
    totalHeld(state.cargoLots) <= state.capacity
  );
}
