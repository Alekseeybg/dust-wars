<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from 'stores/game';
import { SKILLS, MAX_SKILL_EXPERIENCE, type SkillId } from 'data/skills';
import { skillLevel, nextSkillLevel } from 'domain/skills';
import { skillBenefit } from 'src/presentation/skills';
import { t } from 'src/presentation/i18n';
import trading from 'src/assets/market/bag.webp';
import negotiation from 'src/assets/events/merchant.jpg';
import streetSmarts from 'src/assets/events/robbery.jpg';
import connections from 'src/assets/events/rumors.jpg';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const artwork: Record<SkillId, string> = { trading, negotiation, streetSmarts, connections };
const cards = computed(() =>
  SKILLS.map((skill) => {
    const experience = game.skills[skill.id].experience;
    return {
      ...skill,
      experience,
      current: skillLevel(experience),
      next: nextSkillLevel(experience),
    };
  }),
);
</script>

<template>
  <section class="skills-panel" aria-labelledby="skills-heading">
    <header class="skills-heading">
      <h3 id="skills-heading">{{ t('Skills') }}</h3>
      <p>{{ t('Earn 1 XP per skill on each qualifying day.') }}</p>
    </header>
    <div class="skills-grid">
      <article
        v-for="card in cards"
        :key="card.id"
        v-feedback.surface.gold="card.current.level"
        class="skill-card"
      >
        <div class="skill-art">
          <img :src="artwork[card.id]" alt="" width="180" height="160" loading="lazy" />
          <div class="skill-level">
            <strong v-feedback.gold="card.current.level">{{ card.current.level }}</strong
            ><span>{{ t('Level') }}</span>
          </div>
        </div>
        <div class="skill-body">
          <div class="skill-title">
            <h4>{{ t(card.name) }}</h4>
            <span>{{ t(card.current.name) }}</span>
          </div>
          <div class="skill-xp">
            <span>{{ t('Experience') }}</span
            ><strong v-feedback.gold="card.experience" class="mono"
              >{{ card.experience }} /
              {{ card.next?.experience ?? MAX_SKILL_EXPERIENCE }} XP</strong
            >
          </div>
          <progress
            v-meter
            :value="card.experience"
            :max="card.next?.experience ?? MAX_SKILL_EXPERIENCE"
            :aria-label="t(card.name)"
          />
          <div class="skill-effect">
            <span>{{ t('Current benefit') }}</span
            ><strong>{{ skillBenefit(card.id, card.current.level) }}</strong>
          </div>
          <div v-if="card.next" class="skill-next">
            <span>{{ t('Next level') }}</span
            ><span>{{ skillBenefit(card.id, card.next.level) }}</span>
          </div>
          <div v-else class="skill-next skill-max">{{ t('Mastered') }}</div>
          <p>{{ t(card.description) }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../../css/components/ink-frame';

.skills-heading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #6c5940;
}
.skills-heading h3 {
  margin: 0;
  color: var(--gold-soft);
  font: 800 var(--fs-lg)/1.2 var(--display);
  text-transform: uppercase;
}
.skills-heading p {
  margin: 0;
  color: var(--muted);
  font-size: var(--fs-note);
}
.skills-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.skill-card {
  position: relative;
  display: grid;
  grid-template-columns: clamp(116px, 16vw, 185px) minmax(0, 1fr);
  min-width: 0;
  border: 1px solid transparent;
  background: var(--print-grain), linear-gradient(160deg, #242424, #101010);
  overflow: hidden;
  @include ink-frame.frame;
}
.skill-art {
  position: relative;
  min-width: 0;
  border-right: 2px solid #090909;
}
.skill-art img {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.95) saturate(0.9);
}
.skill-art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--print-grain), linear-gradient(transparent 48%, #080808e8);
}
.skill-level {
  position: absolute;
  z-index: 1;
  bottom: 12px;
  left: 12px;
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: var(--paper);
  text-shadow: 1px 2px #000;
}
.skill-level strong {
  font: 800 clamp(34px, 4vw, 54px)/1 var(--display);
  color: var(--paper);
  transform: skewX(-7deg);
  text-shadow: var(--ink-shadow);
}
.skill-level span {
  font-size: var(--fs-caption);
  text-transform: uppercase;
}
.skill-body {
  display: grid;
  gap: 7px;
  padding: 14px;
  min-width: 0;
}
.skill-title,
.skill-xp {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 8px;
}
.skill-title h4 {
  margin: 0;
  color: var(--paper);
  font: 800 var(--fs-lg)/1.1 var(--display);
  text-transform: uppercase;
  text-shadow:
    1px 2px #8f2d13,
    2px 3px #080808;
  transform: skewX(-4deg);
}
.skill-title span,
.skill-xp,
.skill-next,
.skill-body p {
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.skill-xp strong {
  color: var(--header-text, var(--paper));
  white-space: nowrap;
}
progress {
  display: block;
  width: 100%;
  height: 6px;
  border: 0;
  background: #080808;
  accent-color: var(--gold-soft);
}
progress::-webkit-progress-bar {
  background: #080808;
  border-radius: 2px;
}
progress::-webkit-progress-value {
  background: #bf9855;
  border-radius: 2px;
}
.skill-effect,
.skill-next {
  display: grid;
  gap: 2px;
}
.skill-effect {
  padding: 7px 8px;
  background: #101010;
  border-left: 2px solid #7d9360;
}
.skill-effect > span,
.skill-next > span:first-child {
  color: var(--muted);
  font-size: var(--fs-caption);
  text-transform: uppercase;
  letter-spacing: 0.035em;
}
.skill-effect strong {
  line-height: 1.35;
  color: var(--forest-soft);
  font-size: var(--fs-sm);
}
.skill-max {
  color: var(--gold-soft);
}
.skill-body p {
  margin: 0;
  padding-top: 6px;
  border-top: 1px solid var(--stroke);
}
@media (max-width: 760px) {
  .skills-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .skill-card {
    grid-template-columns: clamp(76px, 24vw, 116px) minmax(0, 1fr);
  }
  .skill-body {
    padding: 10px;
  }
  .skill-level {
    left: 6px;
  }
}
</style>
