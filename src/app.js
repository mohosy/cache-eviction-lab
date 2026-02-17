import { parseRequestSequence, sampleSequence, simulate } from "./sim.js";

const refs = {
  policy: document.getElementById("policy-select"),
  capacity: document.getElementById("capacity-input"),
  sequence: document.getElementById("sequence-input"),
  runBtn: document.getElementById("run-btn"),
  sampleBtn: document.getElementById("sample-btn"),
  compareBtn: document.getElementById("compare-btn"),
  status: document.getElementById("status"),
  summary: document.getElementById("summary"),
  lanes: document.getElementById("cache-lanes"),
  traceBody: document.querySelector("#trace-table tbody"),
  compareBody: document.querySelector("#compare-table tbody")
};

function setStatus(message, isError = false) {
  refs.status.textContent = message;
  refs.status.style.color = isError ? "#fca5a5" : "#9ef2c5";
}

function formatPercent(v) {
  return `${(v * 100).toFixed(2)}%`;
}

function renderSummary(result) {
  refs.summary.innerHTML = "";
  const items = [
    `Policy: ${result.policy.toUpperCase()}`,
    `Capacity: ${result.capacity}`,
    `Requests: ${result.total}`,
    `Hits: ${result.hitCount}`,
    `Misses: ${result.missCount}`,
    `Hit rate: ${formatPercent(result.hitRate)}`,
    `Final cache: [${result.finalCache.join(", ")}]`
  ];

  for (const label of items) {
    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = label;
    refs.summary.appendChild(badge);
  }
}

function renderLanes(result) {
  refs.lanes.innerHTML = "";

  const lane = document.createElement("div");
  lane.className = "lane";

  for (const step of result.steps) {
    const slot = document.createElement("div");
    slot.className = `slot ${step.hit ? "hit" : "miss"}`;
    slot.innerHTML = `
      <span class="k">#${step.step}</span>
      <span class="v">${step.key}</span>
      <span class="k">${step.hit ? "HIT" : "MISS"}</span>
      <span class="k">[${step.cache.join(",")}]</span>
    `;
    lane.appendChild(slot);
  }

  refs.lanes.appendChild(lane);
}

function renderTraceTable(result) {
  refs.traceBody.innerHTML = "";
  for (const step of result.steps) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${step.step}</td>
      <td>${step.key}</td>
      <td>${step.hit ? "HIT" : "MISS"}</td>
      <td>${step.evicted ?? "-"}</td>
      <td>[${step.cache.join(", ")}]</td>
    `;
    refs.traceBody.appendChild(row);
  }
}

function renderCompare(sequence, capacity) {
  refs.compareBody.innerHTML = "";
  const policies = ["lru", "lfu", "fifo", "random"];
  for (const policy of policies) {
    const result = simulate(policy, capacity, sequence);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${policy.toUpperCase()}</td>
      <td>${result.hitCount}</td>
      <td>${result.missCount}</td>
      <td>${formatPercent(result.hitRate)}</td>
      <td>[${result.finalCache.join(", ")}]</td>
    `;
    refs.compareBody.appendChild(row);
  }
}

function runOne() {
  try {
    const sequence = parseRequestSequence(refs.sequence.value);
    if (!sequence.length) {
      throw new Error("Enter at least one request key");
    }

    const capacity = Number(refs.capacity.value);
    const result = simulate(refs.policy.value, capacity, sequence);
    renderSummary(result);
    renderLanes(result);
    renderTraceTable(result);
    renderCompare(sequence, capacity);
    setStatus(`Simulation finished with ${result.policy.toUpperCase()}`);
  } catch (error) {
    setStatus(error.message || "Failed to run simulation", true);
  }
}

function loadSample() {
  refs.sequence.value = sampleSequence().join(", ");
  refs.capacity.value = "3";
  refs.policy.value = "lru";
  setStatus("Loaded sample sequence");
}

refs.runBtn.addEventListener("click", runOne);
refs.sampleBtn.addEventListener("click", loadSample);
refs.compareBtn.addEventListener("click", runOne);

loadSample();
runOne();
