export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function distance(a, b) {
  const m = a.length;
  const n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const row = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = row;
  }
  return prev[n];
}

export function similarity(heard, expected) {
  const a = normalize(heard);
  const b = normalize(expected);
  if (!a && !b) return 1;
  const longest = Math.max(a.length, b.length);
  return 1 - distance(a, b) / longest;
}

export function judge(candidates, expected, options = {}) {
  const hit = options.hit ?? 0.85;
  const near = options.near ?? 0.6;
  let best = { score: 0, heard: '' };
  for (const heard of candidates) {
    const score = similarity(heard, expected);
    if (score > best.score) best = { score, heard };
  }
  const verdict = best.score >= hit ? 'acerto' : best.score >= near ? 'quase' : 'erro';
  return { verdict, score: best.score, heard: best.heard };
}
