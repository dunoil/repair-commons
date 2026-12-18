/**
 * Repair Commons shared data and business rules.
 *
 * One source of truth for all three sites: the main triage site, the Parts
 * Library, and Repair Booking. Prices are in USD. All data is grounded here,
 * never invented by an agent. Bookings are demo only and live in the
 * visitor's browser localStorage. No payment is taken anywhere.
 */

export const SERVICE_FEE_USD = 15;
export const LABOR_USD = { low: 25, high: 45 };
export const TIME_SLOTS = ["09:00", "11:00", "14:00", "16:00"];
export const BOOKING_KEY = "repair-commons-bookings-v1";

export const PAGE_FACTS = {
  site: "Repair Commons",
  contact: "Repair Commons demo site. No phone line and no email: this is a demo.",
  demoNote: "Demo only. No real repair is booked, no part is shipped, and no payment is taken.",
  safetyNote: "Unplug the appliance before any check. If you smell burning, see sparks, or water touches live parts, stop and call a local technician.",
  partsLink: "Parts Library",
  bookingLink: "Repair Booking",
  partsUrl: "./parts/",
  bookingUrl: "./booking/",
};

export const APPLIANCES = [
  {
    id: "rice-cooker",
    name: "Rice Cooker",
    blurb: "Electric rice cooker, 1.0 to 1.8 litre, with cook and keep warm modes.",
    symptoms: [
      {
        key: "no-power",
        keywords: ["no power", "dead", "not turn on", "no light", "nothing happens"],
        symptom: "No power at all, no indicator light.",
        likelyFault: "Blown thermal fuse or loose power cord.",
        partId: "rice-cooker-fuse",
        safeChecks: ["Try another wall socket.", "Check that the plug and cord are firm, with no cuts.", "Make sure the inner pot sits flat on the heating plate."],
        danger: "Do not open the base while it is plugged in.",
        costLow: 29, costHigh: 49, diy: true,
      },
      {
        key: "undercooked",
        keywords: ["undercooked", "raw", "half cooked", "not cooked", "hard rice"],
        symptom: "Rice stays undercooked or half raw.",
        likelyFault: "Worn thermostat that switches to keep warm too early.",
        partId: "rice-cooker-thermostat",
        safeChecks: ["Use the marked water level for the rice amount.", "Clean the heating plate and the pot base.", "Check the lid seals flat when closed."],
        danger: "Let the plate cool before you touch it.",
        costLow: 33, costHigh: 53, diy: true,
      },
      {
        key: "no-keep-warm",
        keywords: ["keep warm", "goes cold", "cold after", "warm fails"],
        symptom: "Cooks fine, but keep warm does not work and rice goes cold.",
        likelyFault: "Failed keep warm heater or thermostat contact.",
        partId: "rice-cooker-thermostat",
        safeChecks: ["Check the keep warm light after cooking ends.", "Clean the contacts under the pot.", "Try a full cook cycle again after cooling."],
        danger: "Unplug before cleaning contacts.",
        costLow: 33, costHigh: 53, diy: true,
      },
      {
        key: "burning-smell",
        keywords: ["burning", "burnt smell", "smoke", "smell"],
        symptom: "Burning smell or smoke during cooking.",
        likelyFault: "Food residue burnt on the heating plate, or a failing heating element.",
        partId: "rice-cooker-heating-plate",
        safeChecks: ["Unplug at once and let it cool.", "Clean burnt residue from the plate and pot base.", "Do not use it again until the smell is gone."],
        danger: "Stop using it. Burning smell can mean a failing element.",
        costLow: 39, costHigh: 64, diy: false,
      },
    ],
  },
  {
    id: "fan",
    name: "Standing Fan",
    blurb: "Standing oscillating fan with 3 speeds.",
    symptoms: [
      {
        key: "hums",
        keywords: ["hum", "buzz", "humming", "noise", "tries to start"],
        symptom: "Hums or buzzes but the blades barely move.",
        likelyFault: "Failed start capacitor.",
        partId: "fan-capacitor",
        safeChecks: ["Unplug, then spin the blades by hand to check for stiffness.", "Clean dust from the motor vents.", "Do not leave it humming: switch it off."],
        danger: "A humming motor can overheat. Switch it off.",
        costLow: 31, costHigh: 47, diy: true,
      },
      {
        key: "no-spin",
        keywords: ["no spin", "not spin", "not moving", "dead", "no power"],
        symptom: "Blades do not spin at any speed.",
        likelyFault: "Failed start capacitor or worn motor.",
        partId: "fan-capacitor",
        safeChecks: ["Check the plug and speed switch.", "Spin the blades by hand when unplugged: they should turn freely.", "Listen for a hum when you switch it on."],
        danger: "Unplug before touching the blades.",
        costLow: 31, costHigh: 51, diy: true,
      },
      {
        key: "wobbles",
        keywords: ["wobble", "shake", "vibrate", "rattle", "noisy"],
        symptom: "Fan wobbles, shakes, or rattles while running.",
        likelyFault: "Loose blade nut or bent blade.",
        partId: "fan-blade",
        safeChecks: ["Unplug and tighten the blade nut.", "Check that all blades sit straight.", "Check the base screws on a flat floor."],
        danger: "Unplug before touching the blades.",
        costLow: 34, costHigh: 49, diy: true,
      },
      {
        key: "slow",
        keywords: ["slow", "weak", "low speed", "speed"],
        symptom: "Runs much slower than it used to, even on high speed.",
        likelyFault: "Weak capacitor or dust in the motor.",
        partId: "fan-capacitor",
        safeChecks: ["Clean the blades and the rear grille.", "Check the speed switch clicks firmly.", "Oil the shaft only if the manual allows it."],
        danger: "Unplug before cleaning the grille.",
        costLow: 31, costHigh: 51, diy: true,
      },
    ],
  },
  {
    id: "kettle",
    name: "Electric Kettle",
    blurb: "Electric kettle, 1.7 litre, with auto shutoff.",
    symptoms: [
      {
        key: "no-heat",
        keywords: ["no heat", "not heat", "cold water", "not boil", "dead"],
        symptom: "Does not heat the water at all.",
        likelyFault: "Failed heating element or switch.",
        partId: "kettle-element",
        safeChecks: ["Try another socket.", "Check the base contacts are clean and dry.", "Check the switch clicks down firmly."],
        danger: "Never open the sealed base. Never fill past the max line.",
        costLow: 37, costHigh: 57, diy: false,
      },
      {
        key: "leaks",
        keywords: ["leak", "leaking", "drip", "water under"],
        symptom: "Water leaks from the base or the window.",
        likelyFault: "Worn seal around the water window or base.",
        partId: "kettle-seal",
        safeChecks: ["Dry the outside and fill to the min line to find the leak.", "Check the seal for cracks.", "Do not use a leaking kettle."],
        danger: "Stop using it. Water and electrics are a dangerous mix.",
        costLow: 30, costHigh: 50, diy: false,
      },
      {
        key: "no-shutoff",
        keywords: ["shutoff", "shut off", "keeps boiling", "will not stop", "boils over"],
        symptom: "Keeps boiling and does not switch off.",
        likelyFault: "Failed auto shutoff switch.",
        partId: "kettle-switch",
        safeChecks: ["Switch it off by hand and unplug it.", "Check the lid is fully closed.", "Do not leave it boiling unattended."],
        danger: "Stop using it until the switch is fixed. It can boil dry.",
        costLow: 32, costHigh: 52, diy: false,
      },
      {
        key: "trips-breaker",
        keywords: ["trip", "breaker", "fuse", "power cut", "sparks"],
        symptom: "Trips the breaker or blows a fuse when switched on.",
        likelyFault: "Shorted heating element.",
        partId: "kettle-element",
        safeChecks: ["Unplug it and do not switch it on again.", "Try another socket once, with nothing else on it.", "If it trips again, stop."],
        danger: "Stop using it. A short can cause a fire.",
        costLow: 37, costHigh: 57, diy: false,
      },
    ],
  },
  {
    id: "washing-machine",
    name: "Washing Machine",
    blurb: "Front load washing machine, 7 kg.",
    symptoms: [
      {
        key: "no-drain",
        keywords: ["no drain", "not drain", "water stays", "water left", "flood"],
        symptom: "Water stays in the drum after the cycle.",
        likelyFault: "Blocked drain filter or failed drain pump.",
        partId: "washer-drain-pump",
        safeChecks: ["Clean the drain filter at the front bottom.", "Check the drain hose is not kinked.", "Run a short drain only cycle."],
        danger: "Unplug before opening the filter. Have towels ready: water will spill.",
        costLow: 53, costHigh: 78, diy: true,
      },
      {
        key: "no-spin",
        keywords: ["no spin", "not spin", "drum", "slow spin"],
        symptom: "Drum does not spin, or spins very slowly.",
        likelyFault: "Worn drive belt.",
        partId: "washer-belt",
        safeChecks: ["Check the load is balanced, not all on one side.", "Try a spin only cycle with a small load.", "Listen for the motor running without the drum."],
        danger: "Unplug before checking the back panel. Do not reach into a moving drum.",
        costLow: 36, costHigh: 61, diy: false,
      },
      {
        key: "leaks",
        keywords: ["leak", "leaking", "water on floor", "puddle"],
        symptom: "Water leaks onto the floor during a wash.",
        likelyFault: "Torn door seal or loose hose.",
        partId: "washer-door-seal",
        safeChecks: ["Check the door seal for tears or trapped clothes.", "Tighten the inlet hose by hand.", "Check the detergent drawer is closed."],
        danger: "Mop up water at once. Unplug if water reaches the socket.",
        costLow: 43, costHigh: 68, diy: false,
      },
      {
        key: "loud-shaking",
        keywords: ["loud", "shake", "shaking", "bang", "jump", "vibrate"],
        symptom: "Loud banging and shaking during spin.",
        likelyFault: "Unbalanced load or worn shock absorbers, often just an uneven load.",
        partId: "washer-belt",
        safeChecks: ["Stop the cycle and spread the load evenly.", "Check the feet are level on the floor.", "Try again with a smaller load."],
        danger: "Stop the machine if it walks across the floor.",
        costLow: 25, costHigh: 50, diy: true,
      },
    ],
  },
  {
    id: "refrigerator",
    name: "Refrigerator",
    blurb: "Two door refrigerator with freezer, 250 litre.",
    symptoms: [
      {
        key: "not-cooling",
        keywords: ["not cooling", "not cold", "warm", "food spoils", "fridge warm"],
        symptom: "Fridge section is warm, food spoils fast.",
        likelyFault: "Failed thermostat or compressor relay.",
        partId: "fridge-thermostat",
        safeChecks: ["Check the temperature dial is not on the warmest setting.", "Check the door seal closes all round.", "Clean dust from the rear coils."],
        danger: "Do not open sealed cooling parts. Move perishable food to a cool box.",
        costLow: 41, costHigh: 66, diy: false,
      },
      {
        key: "frost",
        keywords: ["frost", "ice build", "ice", "freezer ice"],
        symptom: "Heavy frost builds up in the freezer.",
        likelyFault: "Door seal leak letting warm air in.",
        partId: "fridge-thermostat",
        safeChecks: ["Check the door seal for gaps with a sheet of paper.", "Do not leave the door open.", "Defrost fully, then watch for new frost."],
        danger: "Unplug before defrosting. Never chip ice with a knife.",
        costLow: 41, costHigh: 66, diy: true,
      },
      {
        key: "noisy-compressor",
        keywords: ["noisy", "loud", "click", "clicking", "buzz"],
        symptom: "Compressor clicks, buzzes loudly, or cycles on and off.",
        likelyFault: "Failed compressor start relay.",
        partId: "fridge-compressor-relay",
        safeChecks: ["Check the fridge is level.", "Clean dust from the rear coils.", "Note how often it clicks in an hour."],
        danger: "Do not open sealed cooling parts.",
        costLow: 38, costHigh: 63, diy: false,
      },
      {
        key: "water-leak",
        keywords: ["leak", "water", "puddle", "pool"],
        symptom: "Water pools under or inside the fridge.",
        likelyFault: "Blocked defrost drain.",
        partId: "fridge-thermostat",
        safeChecks: ["Check the drain hole at the back of the fridge section.", "Clear it gently with warm water.", "Check the door seal."],
        danger: "Mop up water at once. Unplug if water reaches the socket.",
        costLow: 41, costHigh: 66, diy: true,
      },
    ],
  },
  {
    id: "blender",
    name: "Blender",
    blurb: "Countertop blender, 1.5 litre jug, 500 W.",
    symptoms: [
      {
        key: "jammed",
        keywords: ["jam", "jammed", "stuck", "blades stuck", "will not turn"],
        symptom: "Blades are jammed and will not turn.",
        likelyFault: "Food jammed under the blades, or a worn blade assembly.",
        partId: "blender-blade-assembly",
        safeChecks: ["Unplug, remove the jug, and clear the jam with a spoon.", "Check the blade spins freely by hand.", "Add liquid before hard food next time."],
        danger: "Unplug before touching the blades. They are sharp.",
        costLow: 35, costHigh: 55, diy: true,
      },
      {
        key: "hums-no-spin",
        keywords: ["hum", "buzz", "motor runs", "no spin"],
        symptom: "Motor hums but the blades do not spin.",
        likelyFault: "Worn motor coupling between motor and jug.",
        partId: "blender-motor-coupling",
        safeChecks: ["Unplug and check the coupling teeth are not stripped.", "Check the jug sits flat on the base.", "Try the jug empty."],
        danger: "Unplug before checking the coupling.",
        costLow: 32, costHigh: 52, diy: true,
      },
      {
        key: "leaks-base",
        keywords: ["leak", "leaking", "drip", "base wet"],
        symptom: "Liquid leaks from the base of the jug.",
        likelyFault: "Worn blade assembly seal.",
        partId: "blender-blade-assembly",
        safeChecks: ["Check the jug seal ring for cracks.", "Tighten the blade base by hand.", "Do not fill past the max line."],
        danger: "Unplug and dry the base before use.",
        costLow: 35, costHigh: 55, diy: true,
      },
      {
        key: "overheats",
        keywords: ["overheat", "hot", "smell", "stops", "cuts out"],
        symptom: "Overheats and cuts out during use.",
        likelyFault: "Overloaded motor or blocked vents.",
        partId: "blender-motor-coupling",
        safeChecks: ["Let it cool for 30 minutes.", "Blend in short bursts with enough liquid.", "Clean the vents on the base."],
        danger: "Let it cool fully before touching the motor base.",
        costLow: 32, costHigh: 52, diy: true,
      },
    ],
  },
];

export const PARTS = [
  { id: "rice-cooker-fuse", name: "Rice cooker thermal fuse", applianceId: "rice-cooker", priceUsd: 4, stock: 24, compatible: ["rice-cooker"], note: "In stock." },
  { id: "rice-cooker-thermostat", name: "Rice cooker thermostat", applianceId: "rice-cooker", priceUsd: 8, stock: 18, compatible: ["rice-cooker"], note: "In stock." },
  { id: "rice-cooker-heating-plate", name: "Rice cooker heating plate", applianceId: "rice-cooker", priceUsd: 14, stock: 9, compatible: ["rice-cooker"], note: "In stock." },
  { id: "fan-capacitor", name: "Fan start capacitor 2uF", applianceId: "fan", priceUsd: 6, stock: 31, compatible: ["fan"], note: "In stock." },
  { id: "fan-motor", name: "Fan motor 50W", applianceId: "fan", priceUsd: 22, stock: 3, compatible: ["fan"], note: "Low stock, only 3 left." },
  { id: "fan-blade", name: "Fan blade set, 3 blades", applianceId: "fan", priceUsd: 9, stock: 15, compatible: ["fan"], note: "In stock." },
  { id: "kettle-element", name: "Kettle heating element", applianceId: "kettle", priceUsd: 12, stock: 11, compatible: ["kettle"], note: "In stock." },
  { id: "kettle-switch", name: "Kettle auto shutoff switch", applianceId: "kettle", priceUsd: 7, stock: 20, compatible: ["kettle"], note: "In stock." },
  { id: "kettle-seal", name: "Kettle window seal ring", applianceId: "kettle", priceUsd: 5, stock: 0, compatible: ["kettle"], note: "Out of stock. Restock expected in 2 weeks." },
  { id: "washer-drain-pump", name: "Washing machine drain pump", applianceId: "washing-machine", priceUsd: 28, stock: 7, compatible: ["washing-machine"], note: "In stock." },
  { id: "washer-belt", name: "Washing machine drive belt", applianceId: "washing-machine", priceUsd: 11, stock: 14, compatible: ["washing-machine"], note: "In stock." },
  { id: "washer-door-seal", name: "Washing machine door seal", applianceId: "washing-machine", priceUsd: 18, stock: 2, compatible: ["washing-machine"], note: "Low stock, only 2 left." },
  { id: "fridge-thermostat", name: "Refrigerator thermostat", applianceId: "refrigerator", priceUsd: 16, stock: 10, compatible: ["refrigerator"], note: "In stock." },
  { id: "fridge-compressor-relay", name: "Refrigerator compressor relay", applianceId: "refrigerator", priceUsd: 13, stock: 12, compatible: ["refrigerator"], note: "In stock." },
  { id: "blender-blade-assembly", name: "Blender blade assembly", applianceId: "blender", priceUsd: 10, stock: 17, compatible: ["blender"], note: "In stock." },
  { id: "blender-motor-coupling", name: "Blender motor coupling", applianceId: "blender", priceUsd: 7, stock: 22, compatible: ["blender"], note: "In stock." },
];

export function normalize(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

export function findAppliance(query) {
  const q = normalize(query);
  if (!q) return null;
  for (const app of APPLIANCES) {
    if (q.includes(normalize(app.name)) || q.includes(app.id.replace(/-/g, " ")) || app.id === q.replace(/ /g, "-")) return app;
  }
  for (const app of APPLIANCES) {
    const first = normalize(app.name).split(" ")[0];
    if (q.includes(first)) return app;
  }
  return null;
}

export function getPart(partId) {
  return PARTS.find((p) => p.id === partId) || null;
}

export function matchSymptom(appliance, text) {
  const q = normalize(text);
  let best = null;
  let bestScore = 0;
  for (const s of appliance.symptoms) {
    let score = 0;
    for (const kw of s.keywords) {
      if (q.includes(kw)) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return best;
}

export function diagnose(applianceQuery, symptomText) {
  const appliance = findAppliance(applianceQuery) || findAppliance(symptomText);
  if (!appliance) {
    return { ok: false, reason: "Tell me which appliance is broken. We cover rice cooker, fan, kettle, washing machine, refrigerator, and blender." };
  }
  const symptom = matchSymptom(appliance, symptomText || applianceQuery);
  if (!symptom) {
    return {
      ok: true, appliance: appliance.name, applianceId: appliance.id,
      symptom: "No exact symptom matched.",
      likelyFault: "Not yet known from the symptom given.",
      part: null, safeChecks: ["Describe the symptom in plain words, for example no power, leaks, or loud shaking."],
      danger: PAGE_FACTS.safetyNote, costLow: null, costHigh: null, diy: false,
      knownSymptoms: appliance.symptoms.map((s) => s.symptom),
    };
  }
  const part = getPart(symptom.partId);
  return {
    ok: true, appliance: appliance.name, applianceId: appliance.id,
    symptom: symptom.symptom, likelyFault: symptom.likelyFault,
    part: part ? { id: part.id, name: part.name, priceUsd: part.priceUsd, stock: part.stock, note: part.note } : null,
    safeChecks: symptom.safeChecks, danger: symptom.danger,
    costLow: symptom.costLow, costHigh: symptom.costHigh, diy: symptom.diy,
  };
}

export function searchParts(query) {
  const q = normalize(query);
  if (!q) return PARTS.map((p) => partView(p));
  const words = q.split(" ").filter((w) => w.length > 2);
  return PARTS.filter((p) => {
    const hay = normalize(p.name + " " + p.id + " " + p.applianceId + " " + p.compatible.join(" "));
    return words.some((w) => hay.includes(w)) || q.includes(normalize(p.name));
  }).map((p) => partView(p));
}

export function partView(p) {
  const app = APPLIANCES.find((a) => a.id === p.applianceId);
  return {
    id: p.id, name: p.name, appliance: app ? app.name : p.applianceId,
    applianceId: p.applianceId, priceUsd: p.priceUsd, stock: p.stock,
    inStock: p.stock > 0, note: p.note, compatible: p.compatible,
  };
}

export function quoteRepair(applianceId, partId) {
  const appliance = APPLIANCES.find((a) => a.id === applianceId);
  if (!appliance) return { ok: false, reason: "Unknown appliance id. Use an id from the appliance list." };
  const part = partId ? getPart(partId) : null;
  if (partId && !part) return { ok: false, reason: "Unknown part id. Use an id from the parts list." };
  const partLow = part ? part.priceUsd : 0;
  const partHigh = part ? part.priceUsd : 20;
  return {
    ok: true, appliance: appliance.name, applianceId: appliance.id,
    part: part ? partView(part) : null,
    serviceFeeUsd: SERVICE_FEE_USD,
    laborUsd: LABOR_USD,
    totalLowUsd: SERVICE_FEE_USD + LABOR_USD.low + partLow,
    totalHighUsd: SERVICE_FEE_USD + LABOR_USD.high + partHigh,
    note: "Estimate only. A technician confirms the final price after inspection. No payment is taken here.",
  };
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function validateBooking(args) {
  const a = args || {};
  const appliance = APPLIANCES.find((x) => x.id === a.applianceId);
  if (!appliance) return { ok: false, field: "applianceId", reason: "Choose an appliance from the list." };
  if (!a.fault || String(a.fault).trim().length < 3) return { ok: false, field: "fault", reason: "Describe the fault in a few words." };
  if (!a.date || !/^\d{4}-\d{2}-\d{2}$/.test(a.date)) return { ok: false, field: "date", reason: "Give a date as YYYY-MM-DD." };
  if (a.date < todayISO()) return { ok: false, field: "date", reason: "The date is in the past. Choose today or a later date." };
  if (!TIME_SLOTS.includes(a.timeSlot)) return { ok: false, field: "timeSlot", reason: "Choose a time slot: 09:00, 11:00, 14:00, or 16:00." };
  if (!a.name || String(a.name).trim().length < 2) return { ok: false, field: "name", reason: "Give a contact name of at least 2 letters." };
  return { ok: true, appliance };
}

export function bookingSummary(args) {
  const check = validateBooking(args);
  if (!check.ok) return check;
  const diagnosis = diagnose(args.applianceId, args.fault);
  const partId = diagnosis.ok && diagnosis.part ? diagnosis.part.id : null;
  const quote = quoteRepair(args.applianceId, partId);
  return {
    ok: true, appliance: check.appliance.name, applianceId: check.appliance.id,
    fault: String(args.fault).trim(), date: args.date, timeSlot: args.timeSlot,
    name: String(args.name).trim(),
    serviceFeeUsd: SERVICE_FEE_USD, laborUsd: LABOR_USD,
    part: quote.part, totalLowUsd: quote.totalLowUsd, totalHighUsd: quote.totalHighUsd,
    note: "Demo booking only. Nothing is charged and no technician is sent.",
  };
}

export function makeBookingCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return "RC-" + out;
}

export function createBooking(args, existing) {
  const summary = bookingSummary(args);
  if (!summary.ok) return summary;
  const booking = {
    code: makeBookingCode(), appliance: summary.appliance, applianceId: summary.applianceId,
    fault: summary.fault, date: summary.date, timeSlot: summary.timeSlot, name: summary.name,
    serviceFeeUsd: summary.serviceFeeUsd, totalLowUsd: summary.totalLowUsd,
    totalHighUsd: summary.totalHighUsd, status: "confirmed (demo)", createdAt: new Date().toISOString(),
  };
  return { ok: true, booking, bookings: (existing || []).concat([booking]) };
}

export function lookUpBooking(bookings, code, name) {
  const list = bookings || [];
  const found = list.find((b) => b.code.toUpperCase() === String(code || "").trim().toUpperCase()
    && normalize(b.name) === normalize(name));
  if (!found) return { ok: false, reason: "No booking matches that code and name. Check the code, for example RC-XXXX, and the name used at booking." };
  return { ok: true, booking: found };
}

export function loadBookings() {
  try {
    if (typeof localStorage === "undefined") return [];
    return JSON.parse(localStorage.getItem(BOOKING_KEY) || "[]");
  } catch (e) { return []; }
}

export function saveBookings(list) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(BOOKING_KEY, JSON.stringify(list));
  } catch (e) { /* storage unavailable, bookings stay in memory only */ }
}

/**
 * Store used by the booking write window on the Booking site. It shares the
 * same rules as the page form, but the visitor types their name in the
 * window, never in the chat.
 */
export class RepairBookingStore {
  problem(request) {
    const check = validateBooking({
      applianceId: request.applianceId, fault: request.fault,
      date: request.date, timeSlot: request.timeSlot, name: "Visitor",
    });
    return check.ok ? null : check.reason;
  }
  detailErrors(request, details) {
    const errors = {};
    if (!details.name || String(details.name).trim().length < 2) errors.name = "Give a contact name of at least 2 letters.";
    const problem = this.problem(request);
    if (problem) errors.request = problem;
    return errors;
  }
  summaryLines(request) {
    const summary = bookingSummary({
      applianceId: request.applianceId, fault: request.fault,
      date: request.date, timeSlot: request.timeSlot, name: "Visitor",
    });
    if (!summary.ok) return [summary.reason];
    return [
      "Appliance: " + summary.appliance,
      "Fault: " + summary.fault,
      "Date: " + summary.date + " at " + summary.timeSlot,
      "Service fee: $" + summary.serviceFeeUsd + ". Estimated total: $" + summary.totalLowUsd + " to $" + summary.totalHighUsd + ".",
      "Demo booking only. No payment is taken and no technician is sent.",
    ];
  }
  submit(request, details) {
    const result = createBooking({
      applianceId: request.applianceId, fault: request.fault,
      date: request.date, timeSlot: request.timeSlot, name: details.name,
    }, loadBookings());
    if (!result.ok) return { ok: false, reason: result.reason };
    saveBookings(result.bookings);
    const b = result.booking;
    return {
      ok: true, reference: b.code,
      summary: "Repair booking " + b.code + " for a " + b.appliance + " on " + b.date + " at " + b.timeSlot + ". Estimated total $" + b.totalLowUsd + " to $" + b.totalHighUsd + ".",
      booking: b,
    };
  }
}
