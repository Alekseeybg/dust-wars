<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useGameStore } from 'stores/game';
import {
  EQUIPMENT,
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_VENDORS,
  getEquipment,
  type EquipmentId,
  type EquipmentItem,
} from 'data/equipment';
import { getCity } from 'data/cities';
import { CONFIG } from 'data/config';
import {
  equippedItem,
  localVendor,
  resaleValue,
  vendorStatus,
  type EquipmentAction,
} from 'domain/equipment';
import { itemBenefit, vendorRequirement } from 'src/presentation/equipment';
import { failureText } from 'src/presentation/errors';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import { notify } from 'src/presentation/notify';
import BaseDialog from 'components/BaseDialog.vue';
import SectionHeading from 'components/SectionHeading.vue';
import DestinationArt from 'components/DestinationArt.vue';
import EquipmentArt from './EquipmentArt.vue';
import { vFeedback } from 'src/presentation/feedback';

const game = useGameStore();
const route = useRoute();
const vendor = computed(() => localVendor(game));
const stock = computed(() => EQUIPMENT.filter((item) => item.vendor === vendor.value?.city));
const inventory = computed(() =>
  EQUIPMENT.filter((item) => game.equipment.owned[item.id] !== undefined),
);
const slots = computed(() =>
  EQUIPMENT_CATEGORIES.map((category) => ({
    ...category,
    item: equippedItem(game, category.id),
    artwork: EQUIPMENT.find((item) => item.category === category.id)!,
  })),
);
const vendors = computed(() => {
  const next = EQUIPMENT_VENDORS.find((entry) => vendorStatus(game, entry) === 'locked');
  return EQUIPMENT_VENDORS.map((entry) => ({
    ...entry,
    status: vendorStatus(game, entry),
    known: entry === next || vendorStatus(game, entry) !== 'locked',
    requirement: vendorRequirement(game, entry),
  }));
});

const confirming = ref(false);
const transaction = ref<{ action: 'buy' | 'sell'; id: EquipmentId } | null>(null);
const receipt = computed(() => {
  const order = transaction.value;
  if (!order) return null;
  return { ...order, item: getEquipment(order.id), ...game.equipmentQuote(order.action, order.id) };
});
const collectionWarning = computed(() => {
  const order = receipt.value;
  if (!order || order.action !== 'buy') return false;
  return (
    (game.finalDay && order.cash < game.debt) ||
    !!(game.weekly && game.weekly.daysLeft <= 2 && order.cash < game.weekly.remaining)
  );
});

function isEquipped(item: EquipmentItem) {
  return game.equipment.equipped[item.category] === item.id;
}
function equipAction(item: EquipmentItem): EquipmentAction {
  return isEquipped(item) ? 'unequip' : 'equip';
}
function actionReason(action: EquipmentAction, id: EquipmentId) {
  const plan = game.equipmentQuote(action, id);
  return plan.reason ? failureText(plan.reason, Math.max(0, game.cargoUsed - plan.capacity)) : '';
}
function changeSlot(item: EquipmentItem) {
  if (game.changeEquipment(equipAction(item), item.id))
    notify({ type: 'positive', message: t('Equipment updated'), caption: t(item.name) });
}
function review(action: 'buy' | 'sell', id: EquipmentId) {
  if (game.equipmentQuote(action, id).reason) return;
  transaction.value = { action, id };
  confirming.value = true;
}
function confirm() {
  const order = receipt.value;
  if (!order || order.reason || !game.changeEquipment(order.action, order.id)) return;
  confirming.value = false;
  notify({
    type: 'positive',
    message: order.action === 'buy' ? t('Equipment purchased') : t('Equipment sold'),
    caption: t(order.item.name),
  });
}
function showShop() {
  document.getElementById('equipment-shop')?.scrollIntoView({
    block: 'start',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
onMounted(() => {
  if (route.query.shop === '1') showShop();
});
watch(
  () => route.query.shop,
  (shop) => {
    if (shop === '1') showShop();
  },
  { flush: 'post' },
);
</script>

<template>
  <section class="equipment-panel" :aria-label="t('Equipment')">
    <header class="equipment-heading">
      <h3>{{ t('Equipped items') }}</h3>
      <button v-if="vendor" type="button" class="section-action shop-shortcut" @click="showShop">
        {{ t('Visit local shop') }}
      </button>
    </header>
    <div class="slots">
      <article
        v-for="slot in slots"
        :key="slot.id"
        v-feedback.surface.gold="slot.item?.id ?? ''"
        class="slot"
        :class="{ 'slot--equipped': slot.item }"
      >
        <EquipmentArt :item="slot.item ?? slot.artwork" :empty="!slot.item" />
        <div class="slot-details">
          <span class="category">{{ t(slot.name) }}</span>
          <strong>{{ slot.item ? t(slot.item.name) : t('Empty slot') }}</strong>
          <span v-if="slot.id === 'cargo'" class="benefit">{{
            t('{capacity}g cargo capacity', { capacity: game.capacity })
          }}</span>
          <span v-else-if="slot.item" class="benefit">{{ itemBenefit(slot.item) }}</span>
        </div>
        <button
          v-if="slot.item"
          type="button"
          class="section-action slot-action"
          :title="actionReason('unequip', slot.item.id)"
          :disabled="!!actionReason('unequip', slot.item.id)"
          @click="changeSlot(slot.item)"
        >
          {{ t('Unequip') }}
        </button>
        <small v-if="slot.item && actionReason('unequip', slot.item.id)" class="reason">{{
          actionReason('unequip', slot.item.id)
        }}</small>
      </article>
    </div>

    <header class="equipment-heading">
      <h3>{{ t('Equipment inventory') }}</h3>
      <span v-feedback.gold="inventory.length" class="mono"
        >{{ inventory.length }}/{{ EQUIPMENT.length }}</span
      >
    </header>
    <p v-if="!inventory.length" class="empty-inventory">
      {{ t('No purchased equipment yet. Visit an unlocked vendor to buy your first item.') }}
    </p>
    <TransitionGroup v-else tag="div" name="inventory-item" appear class="inventory-grid">
      <article
        v-for="item in inventory"
        :key="item.id"
        v-feedback.surface.gold="isEquipped(item)"
        class="inventory-card"
        :class="{ 'inventory-card--active': isEquipped(item) }"
      >
        <EquipmentArt :item="item" />
        <div class="inventory-body">
          <span class="category"
            >{{ t(EQUIPMENT_CATEGORIES.find((category) => category.id === item.category)!.name) }} ·
            {{ t('Tier {tier}', { tier: item.tier }) }}</span
          >
          <h4>{{ t(item.name) }}</h4>
          <p class="benefit">{{ itemBenefit(item) }}</p>
          <dl class="item-values">
            <div>
              <dt>{{ t('Purchase price') }}</dt>
              <dd class="mono">{{ money(game.equipment.owned[item.id]!) }}</dd>
            </div>
            <div>
              <dt>{{ t('Resale value') }}</dt>
              <dd class="mono">{{ money(resaleValue(game.equipment.owned[item.id]!)) }}</dd>
            </div>
          </dl>
          <div class="item-actions">
            <button
              type="button"
              class="section-action"
              :class="{ 'equipped-action': isEquipped(item) }"
              :disabled="!!actionReason(equipAction(item), item.id)"
              @click="changeSlot(item)"
            >
              {{ isEquipped(item) ? t('Unequip') : t('Equip') }}
            </button>
            <button
              type="button"
              class="section-action sell-action"
              :disabled="!!actionReason('sell', item.id)"
              @click="review('sell', item.id)"
            >
              {{ t('Sell') }}
            </button>
          </div>
          <span v-if="isEquipped(item)" class="active-label">{{ t('Equipped') }}</span>
          <small v-if="actionReason(equipAction(item), item.id)" class="reason">{{
            actionReason(equipAction(item), item.id)
          }}</small>
          <small v-else-if="actionReason('sell', item.id)" class="reason">{{
            actionReason('sell', item.id)
          }}</small>
        </div>
      </article>
    </TransitionGroup>

    <section v-if="vendor" id="equipment-shop" class="local-shop" :aria-label="t('Equipment shop')">
      <div class="shop-banner">
        <DestinationArt :city="vendor.city" />
        <div>
          <h3>{{ t(vendor.name) }}</h3>
          <span>{{ t(game.city.name) }}</span>
        </div>
      </div>
      <div class="shop-list">
        <article v-for="item in stock" :key="item.id" class="shop-item">
          <EquipmentArt :item="item" />
          <div class="shop-description">
            <span class="category">{{ t('Tier {tier}', { tier: item.tier }) }}</span>
            <h4>{{ t(item.name) }}</h4>
            <p class="benefit">{{ itemBenefit(item) }}</p>
            <small
              v-if="item.category === 'cargo' && item.benefit <= game.equipment.baseCapacity"
              class="category"
              >{{
                t('Your existing base capacity is {capacity}g.', {
                  capacity: game.equipment.baseCapacity,
                })
              }}</small
            >
          </div>
          <div class="shop-price">
            <del v-if="game.equipmentQuote('buy', item.id).amount !== item.price" class="mono">{{
              money(item.price)
            }}</del>
            <strong class="mono">{{ money(game.equipmentQuote('buy', item.id).amount) }}</strong>
            <button
              type="button"
              class="section-action buy-action"
              :disabled="!!actionReason('buy', item.id)"
              @click="review('buy', item.id)"
            >
              {{ game.equipment.owned[item.id] !== undefined ? t('Owned') : t('Buy') }}
            </button>
            <small
              v-if="game.equipment.owned[item.id] === undefined && actionReason('buy', item.id)"
              class="reason"
              >{{ actionReason('buy', item.id) }}</small
            >
          </div>
        </article>
      </div>
    </section>

    <header class="equipment-heading">
      <h3>{{ t('Equipment vendors') }}</h3>
      <span class="mono">{{ game.equipment.vendors.length }}/{{ EQUIPMENT_VENDORS.length }}</span>
    </header>
    <div class="vendors">
      <article
        v-for="entry in vendors"
        :key="entry.city"
        class="vendor"
        :class="{ 'vendor--locked': entry.status === 'locked' }"
      >
        <DestinationArt v-if="entry.known" :city="entry.city" />
        <div class="vendor-details">
          <h4>{{ entry.known ? t(entry.name) : t('Undiscovered vendor') }}</h4>
          <span v-if="entry.known">{{ t(getCity(entry.city).name) }}</span>
          <strong :class="{ benefit: entry.status === 'unlocked' }">{{ entry.requirement }}</strong>
          <router-link
            v-if="entry.status !== 'locked' && entry.city !== game.cityId"
            class="section-action"
            :to="{ path: '/map', query: { destination: entry.city } }"
            >{{ t('View map') }}</router-link
          >
          <button
            v-else-if="entry.city === vendor?.city"
            class="section-action"
            type="button"
            @click="showShop"
          >
            {{ t('Visit local shop') }}
          </button>
        </div>
      </article>
    </div>
  </section>

  <BaseDialog
    v-model="confirming"
    variant="confirm"
    :title="receipt?.action === 'sell' ? t('Sell equipment') : t('Buy equipment')"
  >
    <template #header="{ titleId }"
      ><SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="receipt?.action === 'sell' ? t('Sell equipment') : t('Buy equipment')"
    /></template>
    <div v-if="receipt" class="receipt">
      <div class="receipt-item">
        <EquipmentArt :item="receipt.item" />
        <div>
          <h3>{{ t(receipt.item.name) }}</h3>
          <p class="benefit">{{ itemBenefit(receipt.item) }}</p>
        </div>
      </div>
      <dl class="item-values">
        <div v-if="receipt.action === 'buy'">
          <dt>{{ t('Base price') }}</dt>
          <dd class="mono">{{ money(receipt.item.price) }}</dd>
        </div>
        <div v-if="receipt.action === 'buy'">
          <dt>{{ t('Negotiation discount') }}</dt>
          <dd class="mono">{{ money(receipt.item.price - receipt.amount) }}</dd>
        </div>
        <div>
          <dt>{{ receipt.action === 'buy' ? t('Purchase price') : t('Resale value') }}</dt>
          <dd class="mono">{{ money(receipt.amount) }}</dd>
        </div>
        <div>
          <dt>{{ t('Cash after transaction') }}</dt>
          <dd class="mono">{{ money(receipt.cash) }}</dd>
        </div>
        <div v-if="receipt.capacity !== game.capacity">
          <dt>{{ t('Cargo capacity') }}</dt>
          <dd class="mono">{{ game.capacity }}g → {{ receipt.capacity }}g</dd>
        </div>
      </dl>
      <p v-if="collectionWarning" class="reason">
        {{ t('This purchase leaves insufficient cash for the upcoming loan payment.') }}
      </p>
      <p
        v-if="
          receipt.action === 'buy' &&
          receipt.cash + game.bank.balance < CONFIG.WORKING_CAPITAL_WARNING &&
          !game.cargoUsed
        "
        class="reason"
      >
        {{
          t(
            'Only {amount} remains in cash and savings after purchase. Keep funds for your next trade.',
            { amount: money(receipt.cash + game.bank.balance) },
          )
        }}
      </p>
      <p v-if="receipt.action === 'buy'">
        {{ t('Equip this item from your inventory to activate its benefit.') }}
      </p>
      <p
        v-if="
          receipt.action === 'buy' &&
          receipt.item.category === 'cargo' &&
          receipt.item.benefit <= game.equipment.baseCapacity
        "
        class="reason"
      >
        {{
          t('Your existing base capacity is {capacity}g.', {
            capacity: game.equipment.baseCapacity,
          })
        }}
      </p>
      <p v-if="receipt.reason" class="reason">
        {{ failureText(receipt.reason, Math.max(0, game.cargoUsed - receipt.capacity)) }}
      </p>
      <div class="item-actions">
        <button class="section-action" type="button" @click="confirming = false">
          {{ t('Go back') }}</button
        ><button
          class="section-action"
          :class="receipt.action === 'buy' ? 'buy-action' : 'sell-action'"
          type="button"
          :disabled="!!receipt.reason"
          @click="confirm"
        >
          {{ receipt.action === 'buy' ? t('Buy') : t('Sell') }} {{ money(receipt.amount) }}
        </button>
      </div>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
@use '../../css/components/ink-frame';

.equipment-panel {
  display: grid;
  gap: 14px;
}
.equipment-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 6px;
  padding-block: 6px;
  border-bottom: 1px solid #6c5940;
}
h3,
h4 {
  margin: 0;
  font-family: var(--display);
  color: var(--paper);
  line-height: 1.15;
}
h3 {
  color: var(--gold-soft);
  font-size: var(--fs-lg);
  text-transform: uppercase;
  text-shadow: 1px 2px #080808;
}
h4 {
  font-size: var(--fs-md);
}
.slots,
.vendors,
.inventory-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.slot,
.inventory-card,
.vendor,
.shop-item {
  border: 1px solid var(--stroke-2);
  background: var(--print-grain), linear-gradient(155deg, #222, #111);
  min-width: 0;
}
.slot {
  position: relative;
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  align-items: start;
  gap: 8px 12px;
  padding: 10px;
  border-top: 2px solid #444;
}
.slot--equipped {
  border: 1px solid transparent;
  box-shadow: inset 0 0 0 1px #b9923526;
  @include ink-frame.frame;
}
.inventory-card--active {
  border-color: #a68a56;
  border-left: 3px solid #a68a56;
  box-shadow: inset 0 0 0 1px #b9923526;
}
.slot-details {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.category {
  color: #b6a48a;
  font-size: var(--fs-note);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.slot-details strong {
  color: var(--paper);
  font: 800 var(--fs-md)/1.15 var(--display);
  text-shadow: 1px 2px #080808;
}
.benefit {
  color: var(--forest-soft);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.slot-action {
  grid-column: 2;
  justify-self: start;
}
.slot .reason {
  grid-column: 1/-1;
}
.section-action {
  min-height: 34px;
  padding: 7px 10px;
  font-size: var(--fs-note);
  text-align: center;
  white-space: normal;
}
.empty-inventory {
  border: 1px dashed var(--stroke-2);
  padding: 18px;
  color: var(--muted);
  text-align: center;
  margin: 0;
}
.inventory-card {
  display: grid;
  grid-template-columns: minmax(80px, 30%) minmax(0, 1fr);
  align-items: start;
  gap: 12px;
  padding: 10px;
}
.inventory-body {
  min-width: 0;
  display: grid;
  gap: 5px;
}
p {
  margin: 0;
}
.item-values {
  display: grid;
  gap: 5px;
  margin: 4px 0;
  font-size: var(--fs-note);
}
.item-values div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  border-top: 1px solid var(--stroke-2);
  padding-top: 4px;
}
.item-values dt {
  color: var(--muted);
}
.item-values dd {
  margin: 0;
  color: var(--paper);
  white-space: nowrap;
}
.item-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.item-actions > * {
  flex: 1;
}
.equipped-action {
  border-color: #9e7944;
  color: var(--gold-soft);
}
.active-label {
  font-size: var(--fs-note);
  color: var(--gold-soft);
}
.reason {
  color: var(--wine-soft);
  font-size: var(--fs-note);
  line-height: 1.35;
}
.buy-action {
  background: linear-gradient(#293a26, #182719);
  color: var(--forest-soft);
  border-color: #58674b;
}
.sell-action {
  background: linear-gradient(#3b2628, #28191b);
  color: var(--wine-soft);
  border-color: #6d4346;
}
.local-shop {
  position: relative;
  border: 1px solid transparent;
  background: #101010;
  scroll-margin-top: calc(var(--app-header-height, 140px) + 16px);
  @include ink-frame.frame;
}
.shop-banner {
  position: relative;
  min-height: 90px;
  display: flex;
  align-items: end;
  isolation: isolate;
  overflow: hidden;
}
.shop-banner :deep(.destination-art) {
  position: absolute;
  inset: 0;
  aspect-ratio: auto;
  filter: brightness(0.78) saturate(0.88);
  z-index: -1;
}
.shop-banner > div:last-child {
  padding: 14px;
  background: var(--print-grain), linear-gradient(90deg, #080808ee, #080808a0 42%, transparent);
  width: 100%;
}
.shop-banner h3 {
  font: 800 clamp(24px, 2.4vw, 34px)/1.1 var(--display);
  color: var(--paper);
  text-shadow: var(--ink-shadow);
  transform: skewX(-5deg);
}
.shop-banner span {
  color: var(--paper);
  font-size: var(--fs-note);
}
.shop-list {
  padding: 10px;
  display: grid;
  gap: 8px;
}
.shop-item {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr) minmax(76px, auto);
  align-items: center;
  gap: 10px;
  padding: 8px;
}
.shop-description,
.shop-price {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.shop-price {
  text-align: right;
}
.shop-price strong {
  color: var(--gold-soft);
}
.shop-price del {
  color: var(--muted);
  font-size: var(--fs-note);
}
.vendor {
  display: grid;
  grid-template-columns: minmax(80px, 30%) 1fr;
  overflow: hidden;
}
.vendor :deep(.destination-art) {
  height: 100%;
  aspect-ratio: auto;
  border-right: 2px solid #080808;
}
.vendor--locked :deep(.destination-art) {
  filter: grayscale(1) brightness(0.6);
}
.vendor-details {
  padding: 10px;
  display: grid;
  gap: 5px;
  align-content: start;
  grid-column: -2/-1;
}
.vendor-details span,
.vendor-details strong {
  font-size: var(--fs-note);
  color: var(--muted);
}
.vendor-details .benefit {
  color: var(--forest-soft);
}
.vendor-details a {
  text-decoration: none;
}
.vendor:not(:has(.destination-art)) .vendor-details {
  grid-column: 1/-1;
}
.receipt {
  padding: 16px;
  display: grid;
  gap: 12px;
}
.receipt-item {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}
.receipt > p {
  font-size: var(--fs-note);
}
@media (min-width: 1650px) {
  .slots {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .slot {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }
  .slot :deep(.equipment-art) {
    width: 100%;
    max-width: 180px;
    justify-self: center;
  }
  .slot-action {
    grid-column: 1;
  }
  .inventory-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 950px) {
  .slot,
  .inventory-card {
    grid-template-columns: 76px minmax(0, 1fr);
  }
}
@media (max-width: 620px) {
  .slots,
  .inventory-grid,
  .vendors {
    grid-template-columns: 1fr;
  }
  .shop-item {
    grid-template-columns: 66px minmax(0, 1fr);
  }
  .shop-price {
    grid-column: 2;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    text-align: left;
  }
  .shop-price small,
  .shop-price del {
    grid-column: 1/-1;
  }
}
</style>
