const paths = {
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 15v2',
  code: 'M9 3H8a3 3 0 0 0-3 3v3q0 3-3 3 3 0 3 3v3a3 3 0 0 0 3 3h1M15 3h1a3 3 0 0 1 3 3v3q0 3 3 3-3 0-3 3v3a3 3 0 0 1-3 3h-1',
  trace: 'M2 12h5l3-9 4 18 3-9h5',
  error: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9l6 6m0-6-6 6',
  warning: 'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 10v4m0 3v.1',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1',
  check: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
  browser: 'M3 4h18v16H3zM3 9h18M6 6.5h.1m2.9 0h.1',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h.5M7 17h.5',
  ga4: 'M5 20v-4m7 4V9m7 11V3',
  split: 'M3 12h3c6 0 5-7 11-7h4m-3-3 3 3-3 3M6 12c6 0 5 7 11 7h4m-3-3 3 3-3 3',
  merge: 'M3 5h3c6 0 5 7 11 7h4m-4-4 4 4-4 4M3 19h3c6 0 5-7 11-7',
  external: 'M6 18 18 6M7 6h11v11',
};

export function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
