function parseSequence(raw) {
  if (!raw || !raw.trim()) {
    return [];
  }
  return raw
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function createPolicyState(policy) {
  return {
    policy,
    order: [],
    freq: new Map(),
    lastUsed: new Map(),
    insertedAt: new Map(),
    tick: 0
  };
}

function snapshot(order) {
  return [...order];
}

function chooseEvictionCandidate(state) {
  const { order, policy, freq, lastUsed, insertedAt } = state;

  if (!order.length) {
    return null;
  }

  if (policy === "fifo") {
    return order[0];
  }

  if (policy === "random") {
    return order[Math.floor(Math.random() * order.length)];
  }

  if (policy === "lfu") {
    let best = order[0];
    let bestFreq = freq.get(best) ?? 0;
    let bestInsert = insertedAt.get(best) ?? 0;

    for (const key of order) {
      const f = freq.get(key) ?? 0;
      const ins = insertedAt.get(key) ?? 0;
      if (f < bestFreq || (f === bestFreq && ins < bestInsert)) {
        best = key;
        bestFreq = f;
        bestInsert = ins;
      }
    }
    return best;
  }

  // default: lru
  let best = order[0];
  let bestUsed = lastUsed.get(best) ?? 0;
  for (const key of order) {
    const used = lastUsed.get(key) ?? 0;
    if (used < bestUsed) {
      best = key;
      bestUsed = used;
    }
  }
  return best;
}

function markAccess(state, key) {
  state.tick += 1;
  state.lastUsed.set(key, state.tick);
  state.freq.set(key, (state.freq.get(key) ?? 0) + 1);
}

export function simulate(policy, capacity, sequenceInput) {
  const sequence = Array.isArray(sequenceInput) ? [...sequenceInput] : parseSequence(sequenceInput);
  const cap = Number(capacity);

  if (!Number.isInteger(cap) || cap <= 0) {
    throw new Error("Capacity must be a positive integer");
  }

  const normalizedPolicy = String(policy || "lru").toLowerCase();
  if (!["lru", "lfu", "fifo", "random"].includes(normalizedPolicy)) {
    throw new Error("Policy must be one of lru|lfu|fifo|random");
  }

  const state = createPolicyState(normalizedPolicy);
  const hits = [];
  let hitCount = 0;
  let missCount = 0;

  for (let i = 0; i < sequence.length; i += 1) {
    const req = sequence[i];
    const inCache = state.order.includes(req);
    let evicted = null;

    if (inCache) {
      hitCount += 1;
      markAccess(state, req);
      hits.push({
        step: i + 1,
        key: req,
        hit: true,
        evicted,
        cache: snapshot(state.order)
      });
      continue;
    }

    missCount += 1;

    if (state.order.length >= cap) {
      const victim = chooseEvictionCandidate(state);
      evicted = victim;
      state.order = state.order.filter((k) => k !== victim);
      state.freq.delete(victim);
      state.lastUsed.delete(victim);
      state.insertedAt.delete(victim);
    }

    state.order.push(req);
    state.insertedAt.set(req, state.tick + 1);
    markAccess(state, req);

    hits.push({
      step: i + 1,
      key: req,
      hit: false,
      evicted,
      cache: snapshot(state.order)
    });
  }

  const total = sequence.length;
  const hitRate = total ? hitCount / total : 0;
  const missRate = total ? missCount / total : 0;

  return {
    policy: normalizedPolicy,
    capacity: cap,
    sequence,
    total,
    hitCount,
    missCount,
    hitRate: Number(hitRate.toFixed(4)),
    missRate: Number(missRate.toFixed(4)),
    steps: hits,
    finalCache: snapshot(state.order)
  };
}

export function parseRequestSequence(raw) {
  return parseSequence(raw);
}

export function sampleSequence() {
  return ["A", "B", "C", "A", "D", "A", "E", "B", "A", "C", "D", "E"];
}
