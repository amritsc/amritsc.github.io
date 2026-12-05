import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { builds } from '../data';
import { ACCENT, Icon, IconTile } from './ui';

// Featured builds: curated copy from data.js, plus live details from GitHub (stars, last push).
// Any public repo tagged `portfolio` that isn't curated yet still appears, in a simpler card,
// so a new repo shows up on the site without a code change.
export default function LiveRepos() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [live, setLive] = useState({});

  useEffect(() => {
    let alive = true;
    fetch('https://api.github.com/users/amritsc/repos?per_page=100&sort=pushed')
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!alive || !Array.isArray(list)) return;
        const tagged = list.filter((r) => !r.fork && !r.archived && (r.topics || []).includes('portfolio'));
        setLive(Object.fromEntries(tagged.map((r) => [r.name, r])));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const curated = new Set(builds.map((b) => b.repo));
  const extras = Object.values(live).filter((r) => !curated.has(r.name));

  return (
    <div className="mt-16" ref={ref}>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
        <div>
          <h4 className="text-xs font-medium tracking-[0.3em] text-cyan-400 mb-3">FEATURED BUILDS</h4>
          <p className="text-2xl md:text-3xl font-bold text-white">Agentic AI, end to end.</p>
        </div>
        <p className="text-slate-400 text-sm max-w-md">
          Open source, tested, and green in CI. Each repo has an architecture diagram and the tradeoffs behind it.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {builds.map((b, i) => {
          const repo = live[b.repo];
          const url = `https://github.com/amritsc/${b.repo}`;
          return (
            <motion.a
              key={b.repo}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
              className="card-lift group flex flex-col p-6"
              style={{ '--accent': ACCENT[b.color].hex }}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <IconTile icon={b.icon} color={b.color} />
                <span className="w-8 h-8 shrink-0 rounded-full bg-white/[0.06] ring-1 ring-white/10 flex items-center justify-center text-slate-300 group-hover:bg-white group-hover:text-slate-950 transition-all duration-300">
                  <Icon name="arrowUpRight" className="w-4 h-4" />
                </span>
              </div>

              <h5 className="text-lg font-semibold text-white mb-2">{b.title}</h5>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">{b.pitch}</p>

              <ul className="space-y-2 mb-5">
                {b.points.map((p) => (
                  <li key={p} className="flex gap-2 text-sm text-slate-300">
                    <Icon name="check" className={`w-4 h-4 mt-0.5 shrink-0 ${ACCENT[b.color].text}`} />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-wrap items-center gap-2">
                {b.stack.map((s) => (
                  <span key={s} className="text-xs px-2.5 py-1 bg-white/[0.05] ring-1 ring-white/10 text-slate-300 rounded-lg">
                    {s}
                  </span>
                ))}
                <img
                  src={`https://img.shields.io/github/actions/workflow/status/amritsc/${b.repo}/ci.yml?branch=main&label=CI&style=flat-square`}
                  alt="CI status"
                  className="h-5 ml-auto"
                  loading="lazy"
                />
                {repo?.stargazers_count > 0 && (
                  <span className="text-xs px-2 py-1 text-slate-400">{repo.stargazers_count} stars</span>
                )}
              </div>
            </motion.a>
          );
        })}

        {extras.map((r) => (
          <a
            key={r.id}
            href={r.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="card-lift group flex flex-col p-6"
            style={{ '--accent': ACCENT.cyan.hex }}
          >
            <h5 className="text-lg font-semibold text-white mb-2 break-words">{r.name}</h5>
            <p className="text-slate-400 text-sm mb-4">{r.description || 'No description yet.'}</p>
            {r.language && (
              <span className="mt-auto self-start text-xs px-2.5 py-1 bg-white/[0.05] ring-1 ring-white/10 text-slate-300 rounded-lg">
                {r.language}
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
