import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SMOOTH = 'cubic-bezier(0.22, 1, 0.36, 1)';
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Keeps the last value for a moment after it is cleared, so a closing panel can animate out.
export function useLinger(value, ms = 240) {
  const [last, setLast] = useState(value);
  if (value && value !== last) setLast(value);
  useEffect(() => {
    if (value || !last) return undefined;
    const timer = setTimeout(() => setLast(null), ms);
    return () => clearTimeout(timer);
  }, [value, last, ms]);
  return value ?? last;
}

// Slides list items (with a data-id) from their old place to their new one when the list changes.
export function useListMotion(list) {
  const ref = useRef(null);
  const places = useRef(new Map());
  useLayoutEffect(() => {
    const next = new Map();
    for (const item of ref.current.children) {
      const top = item.offsetTop - ref.current.offsetTop;
      const before = places.current.get(item.dataset.id);
      next.set(item.dataset.id, top);
      if (before !== undefined && before !== top && !still()) {
        item.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'none' }], { duration: 450, easing: SMOOTH });
      }
    }
    places.current = next;
  }, [list]);
  return ref;
}

// Slides one item out before it is removed.
export async function leave(item) {
  if (!item || still()) return;
  await item.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(60px) scale(0.96)' }], {
    duration: 260, easing: 'ease-in', fill: 'forwards',
  }).finished;
}

// Places a highlight behind the pressed button in a row, and keeps it there when sizes change.
export function useHighlight(value) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const row = ref.current;
    const button = row.querySelector('[aria-pressed="true"]');
    const place = () => {
      row.style.setProperty('--x', `${button.offsetLeft}px`);
      row.style.setProperty('--w', `${button.offsetWidth}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(row);
    for (const child of row.children) observer.observe(child);
    return () => observer.disconnect();
  }, [value]);
  return ref;
}

// Types phrases into an input's placeholder one after another, for as long as `on` is true.
// It writes to the input directly, so nothing else is redrawn for each letter.
export function useTypedPlaceholder(input, phrases, on) {
  useEffect(() => {
    const element = input.current;
    if (!on || still()) return undefined;
    let timer;
    let phrase = 0;
    let length = phrases[0].length; // starts with the first phrase complete
    let deleting = true;
    const step = () => {
      length += deleting ? -1 : 1;
      element.placeholder = phrases[phrase].slice(0, length) || ' ';
      let wait = deleting ? 24 : 55;
      if (deleting && length === 0) {
        phrase = (phrase + 1) % phrases.length;
        deleting = false;
        wait = 350;
      } else if (!deleting && length === phrases[phrase].length) {
        deleting = true;
        wait = 2200;
      }
      timer = setTimeout(step, wait);
    };
    timer = setTimeout(step, 2200);
    return () => {
      clearTimeout(timer);
      element.placeholder = phrases[0];
    };
  }, [input, phrases, on]);
}

// Counts up or down to a new number.
export function useCount(value, ms = 900) {
  const [shown, setShown] = useState(() => (still() ? value : 0));
  const from = useRef(shown);
  useEffect(() => {
    if (still()) {
      setShown(value);
      return undefined;
    }
    const first = from.current;
    const start = performance.now();
    let frame;
    const step = (now) => {
      const part = Math.min(Math.max((now - start) / ms, 0), 1);
      from.current = Math.round(first + (value - first) * (1 - (1 - part) ** 3));
      setShown(from.current);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}

// A small burst of confetti around an element, for a finished task.
export function celebrate(element, pieces = 18) {
  if (!element || still()) return;
  const box = element.getBoundingClientRect();
  // Inside an open pop-up, the confetti has to be part of it to be seen.
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.left = `${box.left + box.width / 2}px`;
  layer.style.top = `${box.top + box.height / 2}px`;
  const colours = ['#d8f283', '#3366f6', '#f2936f', '#f2b632', '#9fd8f8'];
  for (let i = 0; i < pieces; i += 1) {
    const piece = document.createElement('i');
    const angle = (i / pieces) * 2 * Math.PI + Math.random() * 0.5;
    const reach = 46 + Math.random() * 70;
    piece.style.background = colours[i % colours.length];
    piece.style.borderRadius = i % 3 ? '2px' : '50%';
    layer.append(piece);
    piece.animate([
      { transform: 'translate(0, 0) scale(0.4)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach - 24}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${Math.cos(angle) * reach * 1.15}px, ${Math.sin(angle) * reach + 50}px) rotate(${Math.random() * 720}deg) scale(0.7)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)', fill: 'forwards' });
  }
  (element.closest('dialog') ?? document.body).append(layer);
  setTimeout(() => layer.remove(), 1400);
}
