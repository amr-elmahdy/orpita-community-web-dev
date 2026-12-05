/**
 * Story timeline: on the first scroll that moves the rail, pull the nearest step to the
 * start of the visible area so the section opens on a whole card.
 */
(function () {
  let snapped = false;

  function start(): void {
    const rail = document.querySelector<HTMLElement>(".timeline-scroll");
    if (!rail) {
      setTimeout(start, 300);
      return;
    }

    const scroller = rail;
    function snap(): void {
      const origin = scroller.getBoundingClientRect().left + 6;
      let nearest: number | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const step of scroller.querySelectorAll<HTMLElement>(".journey-step")) {
        const offset = step.getBoundingClientRect().left - origin;
        const distance = Math.abs(offset);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = offset;
        }
      }
      if (nearest !== null && nearestDistance < 90 && nearestDistance > 0.5) {
        scroller.scrollLeft += nearest;
      }
    }

    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (scroller.scrollLeft > 0 && !snapped) {
        snap();
        snapped = true;
      }
      if (ticks > 20) clearInterval(timer);
    }, 300);
  }

  start();
})();
