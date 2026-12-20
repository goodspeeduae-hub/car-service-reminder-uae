// Default service jobs. Every value can be changed by the user in the popup.
const DEFAULT_JOBS = [
  { id: "oil", name: "Engine oil and filter", everyKm: 10000, everyMo: 6 },
  { id: "ac", name: "AC check and gas", everyKm: 0, everyMo: 12 },
  { id: "battery", name: "Battery test", everyKm: 0, everyMo: 6 },
  { id: "tyres", name: "Tyre rotation and pressure", everyKm: 10000, everyMo: 6 },
  { id: "brakes", name: "Brake pads and discs check", everyKm: 20000, everyMo: 12 },
  { id: "coolant", name: "Coolant check", everyKm: 40000, everyMo: 24 },
  { id: "airfilter", name: "Air and cabin filter", everyKm: 15000, everyMo: 12 },
  { id: "rta", name: "RTA registration renewal", everyKm: 0, everyMo: 12 }
];

const DAY = 86400000;

function addMonths(date, n) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

// Returns { daysLeft, kmLeft, status } for one job.
function jobStatus(job, odo, kmPerMonth) {
  if (!job.lastDate) return { status: "unknown" };
  let daysLeft = Infinity;
  let kmLeft = Infinity;
  if (job.everyMo > 0) {
    daysLeft = Math.round((addMonths(job.lastDate, job.everyMo) - Date.now()) / DAY);
  }
  if (job.everyKm > 0 && odo > 0 && job.lastKm >= 0 && job.lastKm !== "") {
    kmLeft = Number(job.lastKm) + Number(job.everyKm) - odo;
    if (kmPerMonth > 0) {
      const kmDays = Math.round((kmLeft / kmPerMonth) * 30);
      daysLeft = Math.min(daysLeft, kmDays);
    }
  }
  let status = "ok";
  if (daysLeft <= 0 || kmLeft <= 0) status = "due";
  else if (daysLeft <= 30 || kmLeft <= 1000) status = "soon";
  return { daysLeft, kmLeft, status };
}

if (typeof module !== "undefined") module.exports = { DEFAULT_JOBS, jobStatus, addMonths };
