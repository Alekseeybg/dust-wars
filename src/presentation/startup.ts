const stages = {
  campaign: 50,
  view: 75,
  ready: 100,
} as const;

/** Count completed startup milestones. Only the initial document has a loading screen. */
export function updateStartup(stage: keyof typeof stages) {
  const screen = document.getElementById('dust-wars-startup');
  const progress = screen?.querySelector<HTMLProgressElement>('.startup-track');
  const percentage = screen?.querySelector('.startup-percent');
  if (!screen || !progress || !percentage || progress.value >= stages[stage]) return;

  screen.dataset.stage = stage;
  progress.value = stages[stage];
  percentage.textContent = `${progress.value}%`;
}
