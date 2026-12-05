import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

// The products Amrit specializes in, with the same marks used on his LinkedIn banner.
// Each one floats on a glass tile around his photo. Tiles drift in a slow 3D orbit, lean away
// from the cursor, can be grabbed and flung (they spring back), and light up in turn with the
// headline. Everything degrades to a calm static grid with reduced motion.
const PRODUCTS = [
  { name: 'Microsoft 365 Copilot', logo: '/logos/m365-copilot.svg' },
  { name: 'GitHub Copilot', logo: '/logos/github-copilot.svg' },
  { name: 'Agent 365', logo: '/logos/agent-365.svg' },
  { name: 'Microsoft Foundry', logo: '/logos/foundry.svg' },
  { name: 'Azure', logo: '/logos/azure.svg' },
  { name: 'Copilot Cowork', logo: '/logos/cowork.png' },
  { name: 'Autopilot', logo: '/logos/autopilot.png' },
];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const asset = (p) => `${BASE}${p}`;

export default function Specialties() {
  const section = useRef(null);
  const field = useRef(null);
  const tiles = useRef([]);
  const inView = useInView(section, { margin: '-15% 0px' });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(null);
  const [photoOk, setPhotoOk] = useState(true);
  // The animation loop reads hover state without re-subscribing every time it changes.
  const hoveredRef = useRef(null);
  hoveredRef.current = hovered;

  // Cycle the highlighted product with the headline.
  useEffect(() => {
    if (!inView || hovered !== null) return undefined;
    const id = setInterval(() => setActive((i) => (i + 1) % PRODUCTS.length), 2200);
    return () => clearInterval(id);
  }, [inView, hovered]);

  useEffect(() => {
    if (hovered !== null) setActive(hovered);
  }, [hovered]);

  // Orbit, cursor parallax/repulsion, drag-and-fling, and scroll-in, in one rAF loop.
  useEffect(() => {
    if (reduce) return undefined;
    const el = field.current;
    if (!el) return undefined;
    const n = PRODUCTS.length;
    const state = PRODUCTS.map((_, i) => ({
      angle: (i / n) * Math.PI * 2,
      dx: 0, // drag/fling offset
      dy: 0,
      vx: 0,
      vy: 0,
      dragging: false,
      px: 0,
      py: 0,
    }));
    let pointer = { x: -9999, y: -9999, nx: 0, ny: 0 };
    let raf = 0;
    let last = performance.now();
    let entry = 0; // 0 = scattered, 1 = in orbit
    let visible = true;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      pointer = {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        nx: (e.clientX - r.left) / r.width - 0.5,
        ny: (e.clientY - r.top) / r.height - 0.5,
      };
      state.forEach((s) => {
        if (!s.dragging) return;
        s.dx += e.clientX - s.px;
        s.dy += e.clientY - s.py;
        s.vx = e.clientX - s.px;
        s.vy = e.clientY - s.py;
        s.px = e.clientX;
        s.py = e.clientY;
      });
    };
    const onLeave = () => {
      pointer = { x: -9999, y: -9999, nx: 0, ny: 0 };
    };
    const onUp = () => state.forEach((s) => (s.dragging = false));
    const downHandlers = tiles.current.map((tile, i) => {
      const h = (e) => {
        state[i].dragging = true;
        state[i].px = e.clientX;
        state[i].py = e.clientY;
        tile.setPointerCapture?.(e.pointerId);
      };
      tile?.addEventListener('pointerdown', h);
      return h;
    });

    el.addEventListener('pointermove', onMove);
    window.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onUp);

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) {
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);

    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const narrow = w < 640;
      const tile = narrow ? 64 : 96;
      // Keep every tile inside the field, and use a rounder orbit on phones where height is spare.
      const rx = Math.min(w / 2 - tile * 0.62, 460);
      const ry = Math.min(h * 0.36, 200) * (narrow ? 1.6 : 1);
      const r = el.getBoundingClientRect();
      // Ease into orbit as the field scrolls toward the middle of the screen.
      const target = Math.max(0, Math.min(1, 1 - (r.top + r.height * 0.3) / window.innerHeight + 0.6));
      entry += (target - entry) * Math.min(1, dt * 4);

      state.forEach((s, i) => {
        const tile = tiles.current[i];
        if (!tile) return;
        if (hoveredRef.current !== i && !s.dragging) s.angle += dt * 0.18;
        // Spring the drag offset back to the orbit, keeping fling momentum.
        if (!s.dragging) {
          s.vx += -s.dx * 0.08;
          s.vy += -s.dy * 0.08;
          s.vx *= 0.86;
          s.vy *= 0.86;
          s.dx += s.vx;
          s.dy += s.vy;
        }
        const depth = Math.sin(s.angle); // -1 back .. 1 front
        let x = cx + Math.cos(s.angle) * rx;
        let y = cy + depth * ry * 0.55 + Math.sin(now / 900 + i * 1.7) * 6;
        // Scattered start: pushed outward and down.
        const sx = cx + Math.cos(s.angle) * w * 0.9;
        const sy = cy + h * 0.6 + Math.sin(i * 2.3) * h * 0.4;
        x = sx + (x - sx) * entry;
        y = sy + (y - sy) * entry;
        // Lean away from the cursor, and parallax by depth.
        const ddx = x - pointer.x;
        const ddy = y - pointer.y;
        const dist = Math.hypot(ddx, ddy) || 1;
        const push = Math.max(0, 150 - dist) / 150;
        x += (ddx / dist) * push * 46 - pointer.nx * 30 * (depth + 1.4);
        y += (ddy / dist) * push * 46 - pointer.ny * 20 * (depth + 1.4);
        x += s.dx;
        y += s.dy;
        const scale = (0.78 + (depth + 1) * 0.16) * (hoveredRef.current === i ? 1.18 : 1);
        tile.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
        tile.style.zIndex = String(Math.round((depth + 1) * 10) + (s.dragging || hoveredRef.current === i ? 50 : 0));
        tile.style.opacity = String(0.55 + (depth + 1) * 0.225 * entry + (1 - entry) * 0.2);
        tile.style.filter = depth < -0.4 && hoveredRef.current !== i ? `blur(${(-depth - 0.4) * 2}px)` : 'none';
      });
      if (visible) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onUp);
      tiles.current.forEach((tile, i) => tile?.removeEventListener('pointerdown', downHandlers[i]));
    };
  }, [reduce]);

  return (
    <section id="specialties" ref={section} className="specialties" aria-labelledby="specialties-title">
      <div className="specialties__head">
        <motion.p
          className="specialties__eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          I specialize in
        </motion.p>
        <h2 id="specialties-title" className="specialties__title">
          <span className="sr-only">I specialize in {PRODUCTS.map((p) => p.name).join(', ')}.</span>
          <span aria-hidden="true" className="specialties__word" key={active}>
            {PRODUCTS[active].name}
          </span>
        </h2>
      </div>

      <div ref={field} className={`specialties__field ${reduce ? 'is-static' : ''}`}>
        <div className="specialties__ring" aria-hidden="true" />
        <div className="specialties__ring specialties__ring--outer" aria-hidden="true" />

        <div className="specialties__me">
          {photoOk ? (
            <img
              src="https://github.com/amritsc.png?size=320"
              alt="Amrit Chauhan"
              onError={() => setPhotoOk(false)}
              draggable="false"
            />
          ) : (
            <img src={asset('/logos/microsoft.svg')} alt="Microsoft" className="specialties__ms-fallback" draggable="false" />
          )}
          {photoOk && (
            <span className="specialties__badge" title="Microsoft">
              <img src={asset('/logos/microsoft.svg')} alt="" draggable="false" />
            </span>
          )}
        </div>

        {PRODUCTS.map((p, i) => (
          <button
            type="button"
            key={p.name}
            ref={(node) => (tiles.current[i] = node)}
            className={`specialties__tile ${active === i ? 'is-active' : ''}`}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            aria-label={p.name}
          >
            <img src={asset(p.logo)} alt="" draggable="false" />
            <span className="specialties__label">{p.name}</span>
          </button>
        ))}
      </div>
      <p className="specialties__hint" aria-hidden="true">Grab a logo and throw it.</p>
    </section>
  );
}
