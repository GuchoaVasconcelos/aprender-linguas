const INTERVALS = [0, 1, 3, 7, 16, 35];

export function newProgress() {
  return { box: 0, due: 0, errors: 0, seen: 0, mastered: false };
}

export function answer(progress, correct, today) {
  const next = { ...progress, seen: progress.seen + 1 };
  if (correct) {
    next.box = Math.min(progress.box + 1, INTERVALS.length - 1);
    next.mastered = next.box >= 3;
  } else {
    next.box = 0;
    next.errors = progress.errors + 1;
    next.mastered = false;
  }
  next.due = today + INTERVALS[next.box];
  return next;
}

export function dueItems(state, today) {
  return Object.entries(state)
    .filter(([, p]) => p.seen > 0 && p.errors > 0 && p.due <= today && !p.mastered)
    .sort((x, y) => x[1].due - y[1].due)
    .map(([id]) => id);
}

export function learnedIds(state) {
  return Object.entries(state)
    .filter(([, p]) => p.seen > 0)
    .map(([id]) => id);
}

export function situationAvailable(situation, state) {
  const learned = new Set(learnedIds(state));
  return situation.itens.every((id) => learned.has(id));
}

export function createSession(state, today) {
  const asked = new Set();
  const queue = dueItems(state, today);
  return {
    queue,
    next() {
      while (queue.length) {
        const id = queue.shift();
        if (!asked.has(id)) return id;
      }
      return null;
    },
    mark(id, correct) {
      if (correct) asked.add(id);
      else queue.push(id);
    },
    record(id, correct) {
      state[id] = answer(state[id] ?? newProgress(), correct, today);
      this.mark(id, correct);
      return state[id];
    },
    wasDone(id) {
      return asked.has(id) && state[id]?.mastered === true;
    },
  };
}
