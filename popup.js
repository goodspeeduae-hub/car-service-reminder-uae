const $ = (id) => document.getElementById(id);
let state = { odo: 0, kmpm: 0, jobs: DEFAULT_JOBS.map((j) => ({ ...j })) };
let editing = null;

async function load() {
  const saved = await chrome.storage.local.get("state");
  if (saved.state) {
    const byId = Object.fromEntries(saved.state.jobs.map((j) => [j.id, j]));
    state = {
      odo: saved.state.odo || 0,
      kmpm: saved.state.kmpm || 0,
      jobs: DEFAULT_JOBS.map((d) => ({ ...d, ...(byId[d.id] || {}) }))
    };
  }
  $("odo").value = state.odo || "";
  $("kmpm").value = state.kmpm || "";
  render();
}

function save() {
  return chrome.storage.local.set({ state });
}

function label(s) {
  if (s.status === "unknown") return "Set last date";
  const parts = [];
  if (isFinite(s.daysLeft)) parts.push(s.daysLeft <= 0 ? "overdue" : `${s.daysLeft} days`);
  if (isFinite(s.kmLeft)) parts.push(s.kmLeft <= 0 ? `${Math.abs(s.kmLeft)} km over` : `${s.kmLeft} km`);
  return parts.join(" or ");
}

function render() {
  const ul = $("jobs");
  ul.textContent = "";
  for (const job of state.jobs) {
    const s = jobStatus(job, Number(state.odo), Number(state.kmpm));
    const li = document.createElement("li");
    li.className = s.status;
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = job.name;
    const due = document.createElement("span");
    due.className = "when";
    due.textContent = label(s);
    li.append(name, due);
    li.addEventListener("click", () => openEditor(job));
    ul.append(li);
  }
}

function openEditor(job) {
  editing = job;
  $("edTitle").textContent = job.name;
  $("edDate").value = job.lastDate || "";
  $("edKm").value = job.lastKm ?? "";
  $("edEveryKm").value = job.everyKm;
  $("edEveryMo").value = job.everyMo;
  $("editor").classList.remove("hidden");
}

$("edSave").addEventListener("click", async () => {
  editing.lastDate = $("edDate").value;
  editing.lastKm = $("edKm").value === "" ? "" : Number($("edKm").value);
  editing.everyKm = Number($("edEveryKm").value) || 0;
  editing.everyMo = Number($("edEveryMo").value) || 0;
  $("editor").classList.add("hidden");
  await save();
  render();
});
$("edCancel").addEventListener("click", () => $("editor").classList.add("hidden"));

for (const id of ["odo", "kmpm"]) {
  $(id).addEventListener("change", async () => {
    state[id] = Number($(id).value) || 0;
    await save();
    render();
  });
}

load();
