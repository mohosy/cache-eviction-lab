<div align="center">
  <img src="docs/hero.svg" alt="Cache Eviction Policy Lab Hero" width="100%" />
</div>

# Cache Eviction Policy Lab

Interactive simulator for cache replacement strategy behavior.

## What it includes

- Policies:
  - LRU
  - LFU
  - FIFO
  - Random
- Adjustable cache capacity
- Custom request sequence input
- Step-by-step trace with eviction history
- Cache state lane visualization
- Comparison table across all policies

## Run locally

```bash
cd /Users/mo/Downloads/cache-eviction-lab
python3 -m http.server 8877
```

Open: `http://127.0.0.1:8877`

## Tests

```bash
cd /Users/mo/Downloads/cache-eviction-lab
npm test
```

## Files

- `/Users/mo/Downloads/cache-eviction-lab/index.html`
- `/Users/mo/Downloads/cache-eviction-lab/styles.css`
- `/Users/mo/Downloads/cache-eviction-lab/src/sim.js`
- `/Users/mo/Downloads/cache-eviction-lab/src/app.js`
- `/Users/mo/Downloads/cache-eviction-lab/tests/sim.test.mjs`
