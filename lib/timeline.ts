/**
 * Timeline preview cards. A card floats beside its milestone on hover, focus or tap.
 * The card element is moved to <body> while open so it can escape the scroll rail,
 * and moved back (with a placeholder comment) on close and on cleanup.
 */
export function bindTimeline(rail: HTMLElement): () => void {
  const ac = new AbortController();
  const { signal } = ac;
  const buttons = [...rail.querySelectorAll<HTMLButtonElement>('.timeline-node')];
  let active: HTMLButtonElement | null = null;
  let card: HTMLElement | null = null;
  let home: Comment | null = null;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let suppressFocus = false;

  function close(restoreFocus = false) {
    clearTimeout(closeTimer);
    const previous = active;
    if (active) active.setAttribute('aria-expanded', 'false');
    if (card) {
      card.hidden = true;
      card.classList.remove('timeline-live');
      if (home) home.after(card);
    }
    if (home) {
      home.remove();
      home = null;
    }
    active = null;
    card = null;
    if (restoreFocus && previous) {
      suppressFocus = true;
      previous.focus({ preventScroll: true });
      suppressFocus = false;
    }
  }

  function place() {
    if (!active || !card) return;
    const r = active.getBoundingClientRect();
    const width = Math.min(340, innerWidth - 32);
    card.style.width = width + 'px';
    card.style.left = Math.max(16, Math.min(innerWidth - width - 16, r.left + r.width / 2 - width / 2)) + 'px';
    const h = card.offsetHeight;
    card.style.top = Math.max(84, Math.min(innerHeight - h - 16, r.top - h - 12)) + 'px';
    card.style.maxHeight = Math.max(120, innerHeight - 100) + 'px';
  }

  function open(button: HTMLButtonElement) {
    clearTimeout(closeTimer);
    if (active === button && card && !card.hidden) {
      place();
      return;
    }
    close();
    const target = document.getElementById(button.getAttribute('aria-controls') || '');
    if (!target) return;
    active = button;
    card = target;
    home = document.createComment('timeline card position');
    card.before(home);
    document.body.append(card);
    card.classList.add('timeline-live');
    card.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    place();
  }

  function defer() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (card && active && !card.matches(':hover') && !active.matches(':hover') && !card.contains(document.activeElement) && document.activeElement !== active) {
        close();
      }
    }, 160);
  }

  const isOwned = () => !!active && !!card && (document.activeElement === active || card.contains(document.activeElement));

  buttons.forEach((b, i) => {
    const target = document.getElementById(b.getAttribute('aria-controls') || '');
    if (!target) return;
    const opts = { signal };
    b.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType !== 'touch') open(b); }, opts);
    b.addEventListener('pointerleave', defer, opts);
    b.addEventListener('focus', () => { if (!suppressFocus) open(b); }, opts);
    b.addEventListener('blur', defer, opts);
    b.addEventListener('click', () => open(b), opts);
    b.addEventListener('keydown', (e) => {
      if ((e.key === 'Tab' && !e.shiftKey) || e.key === 'ArrowDown') {
        e.preventDefault();
        open(b);
        card?.focus({ preventScroll: true });
      } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        const n = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
        const step = buttons[n];
        if (!step) return;
        step.focus();
        step.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        open(step);
      }
    }, opts);
    target.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault();
        active?.focus({ preventScroll: true });
      } else if (e.key === 'Tab') {
        const index = active ? buttons.indexOf(active) : -1;
        e.preventDefault();
        close();
        const after = buttons[index + 1];
        if (after) after.focus();
        else document.querySelector<HTMLElement>('.nc-btn,.journey-all a')?.focus();
      }
    }, opts);
    target.addEventListener('pointerenter', () => clearTimeout(closeTimer), opts);
    target.addEventListener('pointerleave', defer, opts);
    target.addEventListener('focusout', defer, opts);
  });

  document.addEventListener('pointerdown', (e) => {
    const t = e.target as Element;
    if (active && card && !card.contains(t) && !t.closest('.timeline-node')) close();
  }, { signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && active) {
      e.preventDefault();
      close(true);
    }
  }, { signal });
  const onScroll = () => (isOwned() ? place() : close());
  rail.addEventListener('scroll', onScroll, { passive: true, signal });
  addEventListener('scroll', onScroll, { passive: true, signal });
  addEventListener('resize', place, { signal });

  /* First scroll that moves the rail: pull the nearest step to the start of
     * the visible area so the section opens on a whole card. This is the snap
     * the identity script used to poll for from outside React. */
  let snapped = false;
  let snapTicks = 0;
  const snapTimer = setInterval(() => {
    snapTicks += 1;
    if (rail.scrollLeft > 0 && !snapped) {
      const origin = rail.getBoundingClientRect().left + 6;
      let nearest: number | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const step of rail.querySelectorAll<HTMLElement>('.journey-step')) {
        const offset = step.getBoundingClientRect().left - origin;
        const distance = Math.abs(offset);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = offset;
        }
      }
      if (nearest !== null && nearestDistance < 90 && nearestDistance > 0.5) {
        rail.scrollLeft += nearest;
      }
      snapped = true;
    }
    if (snapTicks > 20) clearInterval(snapTimer);
  }, 300);

  const toEnd = () => {
    rail.scrollLeft = rail.scrollWidth;
  };
  const raf = requestAnimationFrame(toEnd);
  addEventListener('load', toEnd, { once: true, signal });

  return () => {
    clearInterval(snapTimer);
    ac.abort();
    cancelAnimationFrame(raf);
    close();
  };
}
