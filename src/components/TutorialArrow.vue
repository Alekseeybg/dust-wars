<template>
  <span class="tutorial-arrow" aria-hidden="true"><span /></span>
</template>

<style scoped>
.tutorial-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 42px;
  filter: drop-shadow(0 2px 3px #000) drop-shadow(0 0 5px #f4b24f88);
  pointer-events: none;
}
.tutorial-arrow span {
  width: 32px;
  height: 38px;
  background: linear-gradient(135deg, #ffe2a0, #e1a237 70%, #a46819);
  clip-path: polygon(33% 0, 67% 0, 67% 48%, 100% 48%, 50% 100%, 0 48%, 33% 48%);
}
@media (prefers-reduced-motion: no-preference) {
  .tutorial-arrow span {
    animation: bounce 1s ease-in-out infinite;
  }
}
@keyframes bounce {
  0%,
  100% {
    transform: translateY(-4px);
  }
  50% {
    transform: translateY(3px);
  }
}
</style>
