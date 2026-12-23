export function initCrystal() {
  const coach = document.querySelector('#coach');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const stages = coach.querySelectorAll('.reading :is(blockquote, p, img)');
  let frame = 0;
  function reveal() {
    frame = 0;
    const {top, height} = coach.getBoundingClientRect();
    const progress = (innerHeight - top) / (innerHeight + height);
    if (progress < 0 || progress > 1) return;
    const positions = Array.from(stages, el => el.getBoundingClientRect().top);
    coach.style.setProperty('--orbit', (progress * 160) + 'deg');
    stages.forEach((el, index) => {
      const fraction = (innerHeight - positions[index]) / Math.min(innerHeight * .36, 260);
      el.style.setProperty('--read', Math.min(1, Math.max(0, fraction)));
    });
  }
  function schedule() {
    if (!frame && motion.matches) frame = requestAnimationFrame(reveal);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(coach);
  schedule();
}
