importScripts("jobs.js");

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("daily-check", { periodInMinutes: 24 * 60 });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "daily-check") return;
  const { state, lastNotified = {} } = await chrome.storage.local.get(["state", "lastNotified"]);
  if (!state) return;
  const today = new Date().toISOString().slice(0, 10);
  const due = state.jobs.filter((j) => {
    const s = jobStatus(j, Number(state.odo), Number(state.kmpm));
    return (s.status === "due" || s.status === "soon") && lastNotified[j.id] !== today;
  });
  if (!due.length) return;
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon128.png",
    title: "Car service coming up",
    message: due.map((j) => j.name).join(", ")
  });
  for (const j of due) lastNotified[j.id] = today;
  await chrome.storage.local.set({ lastNotified });
});

chrome.notifications.onClicked.addListener(() => {
  chrome.tabs.create({ url: "https://goodspeed.ae/?utm_source=chrome_extension&utm_medium=notification" });
});
