/**
 * Demo chat: rule based answers from the site data, used only when the
 * visitor has not set an LLM key. It is labelled demo mode in the page, it
 * never calls an LLM, and it never invents facts: every answer comes from
 * repair-data.js. When a key is set, site.js hides this section and the
 * browser runtime chat is used instead.
 */
import { APPLIANCES, PARTS, diagnose, searchParts, quoteRepair, bookingSummary, TIME_SLOTS, SERVICE_FEE_USD } from "./repair-data.js";

export class DemoChat {
  static SAMPLES = {
    main: [
      "My rice cooker has no power",
      "My fan hums but does not spin",
      "Is the kettle heating element in stock?",
      "How much to fix a washing machine that will not drain?",
      "Book a repair for my blender on Friday",
    ],
    parts: [
      "fan capacitor",
      "kettle seal",
      "washer drain pump",
      "fridge thermostat",
      "blender blade",
    ],
    booking: [
      "What time slots are open?",
      "How much is the service fee?",
      "What appliances can I book a repair for?",
      "How do I find my booking?",
    ],
  };

  static mount(root, kind) {
    if (!root) return;
    const samples = DemoChat.SAMPLES[kind] || DemoChat.SAMPLES.main;
    root.innerHTML = "";
    const title = document.createElement("h3");
    title.textContent = "Demo mode: try without a key";
    const note = document.createElement("p");
    note.textContent = "No LLM key is set, so this demo answers from the site data only. It is not the full AI assistant. Add a key in AI model settings above to use the full assistant.";
    const row = document.createElement("div");
    row.className = "sample-row";
    for (const s of samples) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "secondary";
      b.textContent = s;
      b.addEventListener("click", () => { input.value = s; DemoChat.answer(kind, s, answer); });
      row.append(b);
    }
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Ask about a broken appliance, a part, a price, or a booking";
    input.setAttribute("aria-label", "Demo question");
    const send = document.createElement("button");
    send.type = "submit";
    send.textContent = "Ask in demo mode";
    form.append(input, send);
    const answer = document.createElement("div");
    answer.className = "answer";
    answer.textContent = "Pick a sample question above, or type your own.";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      DemoChat.answer(kind, input.value, answer);
    });
    root.append(title, note, row, form, answer);
  }

  static answer(kind, text, answerEl) {
    const q = String(text || "").trim();
    if (!q) { answerEl.textContent = "Type a question first."; return; }
    if (kind === "parts") { answerEl.textContent = DemoChat.partsAnswer(q); return; }
    if (kind === "booking") { answerEl.textContent = DemoChat.bookingAnswer(q); return; }
    answerEl.textContent = DemoChat.mainAnswer(q);
  }

  static mainAnswer(q) {
    const low = q.toLowerCase();
    if (low.includes("book")) {
      return "To book a repair, use the booking form on this page or on the Repair Booking site: choose the appliance, describe the fault, pick a date and a time slot, and give a contact name. The service fee is $" + SERVICE_FEE_USD + ". Demo only: no payment is taken and no technician is sent.";
    }
    if (low.includes("part") || low.includes("stock") || low.includes("price of")) {
      const found = searchParts(q);
      if (!found.length) return "No part matches that. Try a part name such as fan capacitor, kettle element, or washer drain pump.";
      return found.slice(0, 5).map((p) => p.name + ": $" + p.priceUsd + ", " + (p.inStock ? p.stock + " in stock" : "out of stock") + ". " + p.note).join("\n");
    }
    if (low.includes("how much") || low.includes("cost") || low.includes("quote") || low.includes("fix")) {
      const d = diagnose(q, q);
      if (!d.ok) return d.reason;
      const quote = quoteRepair(d.applianceId, d.part ? d.part.id : null);
      return "Estimated total for a " + d.appliance + ": $" + quote.totalLowUsd + " to $" + quote.totalHighUsd + " (service fee $" + SERVICE_FEE_USD + ", labour $25 to $45, part " + (quote.part ? "$" + quote.part.priceUsd : "up to $20") + "). " + quote.note;
    }
    const d = diagnose(q, q);
    if (!d.ok) return d.reason + "\n\nWe cover: " + APPLIANCES.map((a) => a.name).join(", ") + ".";
    let out = d.appliance + ": " + d.symptom + "\nLikely fault: " + d.likelyFault;
    if (d.part) out += "\nLikely part: " + d.part.name + ", $" + d.part.priceUsd + ", " + d.part.note;
    out += "\nSafe checks:\n- " + d.safeChecks.join("\n- ");
    out += "\nSafety: " + d.danger;
    if (d.costLow) out += "\nEstimated repair cost: $" + d.costLow + " to $" + d.costHigh + ".";
    out += "\n" + (d.diy ? "A careful owner can try the safe checks above." : "This one needs a technician. Do not open sealed parts.");
    return out;
  }

  static partsAnswer(q) {
    const found = searchParts(q);
    if (!found.length) return "No part matches that. Parts in stock include: " + PARTS.filter((p) => p.stock > 0).slice(0, 8).map((p) => p.name).join(", ") + ".";
    return found.map((p) => p.name + " (" + p.appliance + "): $" + p.priceUsd + ", " + (p.inStock ? p.stock + " in stock" : "out of stock") + ". " + p.note).join("\n");
  }

  static bookingAnswer(q) {
    const low = q.toLowerCase();
    if (low.includes("slot") || low.includes("time") || low.includes("open")) {
      return "Open time slots are " + TIME_SLOTS.join(", ") + ", every day. Pick a date today or later, then a slot, in the booking form.";
    }
    if (low.includes("fee") || low.includes("cost") || low.includes("price") || low.includes("much")) {
      return "The service fee is $" + SERVICE_FEE_USD + " per visit. Labour is $25 to $45, plus the part if one is needed. A quote is shown before you confirm. Demo only: no payment is taken.";
    }
    if (low.includes("find") || low.includes("lookup") || low.includes("look up") || low.includes("my booking")) {
      return "Use the Find my booking form with your booking code, for example RC-XXXX, and the contact name used at booking.";
    }
    return "You can book a repair for: " + APPLIANCES.map((a) => a.name).join(", ") + ". Use the booking form: appliance, fault, date, time slot, and contact name. A booking is confirmed only after you confirm it in the dialog.";
  }
}
