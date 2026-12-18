// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Each action wraps an operation of the running page (App.page). The business rules
// stay in repair-data.js and script.js. Operations return {ok: false, reason}
// when they refuse input, before changing anything.
import { App } from "./script.js";
import { APPLIANCES, PARTS, TIME_SLOTS } from "./repair-data.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.diagnoseAction());
    actions.register(SiteActions.searchPartsAction());
    actions.register(SiteActions.quoteRepairAction());
    actions.register(SiteActions.fillBookingFormAction());
    actions.register(SiteActions.placeBookingAction());
    actions.register(SiteActions.lookUpBookingAction());
  }

  static applianceField() {
    return {
      type: "string",
      enum: APPLIANCES.map((a) => a.id),
      description: "Appliance id from website_get_repair_state, such as rice-cooker or fan.",
    };
  }

  static readStateAction() {
    return {
      name: "get_repair_state",
      description: "Read the repair site data and the page state: today, the 6 appliances with their symptoms, the 16 spare parts with prices and stock, time slots, the booking draft in the form, the latest booking made in this tab, and the page facts, including the links to the Parts Library and Repair Booking pages. Call it before answering about appliances, parts, prices, or bookings, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.readState();
  }

  static diagnoseAction() {
    return {
      name: "diagnose_appliance",
      description: "Diagnose a broken appliance from its symptoms, using only the site data. Returns the likely fault, the likely part with its price and stock, safe checks, a safety warning, and an estimated repair cost range. Call website_get_repair_state first for the appliance id. Never invent a fault or a price.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "symptom"],
        properties: {
          applianceId: SiteActions.applianceField(),
          symptom: { type: "string", minLength: 3, maxLength: 300, description: "The symptom in the visitor's own words, for example no power, hums but does not spin, or water leaks." },
        },
      },
      execute: SiteActions.diagnose,
    };
  }

  static diagnose(args) {
    return App.page.diagnose(args);
  }

  static searchPartsAction() {
    return {
      name: "search_parts",
      description: "Search the spare parts list by name, part id, or appliance. Returns each matching part with its price in USD, stock count, and note, including out of stock parts. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 1, maxLength: 120, description: "Part name, part id, or appliance, for example fan capacitor or kettle seal." },
        },
      },
      execute: SiteActions.searchParts,
    };
  }

  static searchParts(args) {
    return App.page.searchParts(args);
  }

  static quoteRepairAction() {
    return {
      name: "quote_repair",
      description: "Price a repair: service fee plus labour plus the named part, if any. Returns the estimated total range in USD. Changes nothing on the page. Call website_get_repair_state first for appliance and part ids.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId"],
        properties: {
          applianceId: SiteActions.applianceField(),
          partId: { type: "string", enum: PARTS.map((p) => p.id), description: "Part id from website_get_repair_state or website_search_parts. Leave out when no part is known yet." },
        },
      },
      execute: SiteActions.quoteRepair,
    };
  }

  static quoteRepair(args) {
    return App.page.quoteRepair(args);
  }

  static fillBookingFormAction() {
    return {
      name: "fill_booking_form",
      description: "Call it only when the visitor asks to fill the booking form. Put an appliance, fault, date, and time slot in the booking form on the page and show its estimated cost there, so the visitor can finish the booking on the page. It does not book. Returns the form draft and total, or ok false with the site's reason, changing nothing else.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "fault", "date", "timeSlot"],
        properties: {
          applianceId: SiteActions.applianceField(),
          fault: { type: "string", minLength: 3, maxLength: 200, description: "The fault in the visitor's words." },
          date: { type: "string", format: "date", description: "Repair date the visitor wants, YYYY-MM-DD, today or later." },
          timeSlot: { type: "string", enum: TIME_SLOTS.slice(), description: "Time slot the visitor wants." },
          name: { type: "string", minLength: 2, maxLength: 80, description: "Contact name, if the visitor gave one. Optional." },
        },
      },
      execute: SiteActions.fillBookingForm,
    };
  }

  static fillBookingForm(args) {
    return App.page.fillBookingForm(args);
  }

  static placeBookingAction() {
    return {
      name: "place_booking",
      description: "Book a demo repair. First ask for any missing appliance, fault, date, time slot, or contact name. In the turn you call it, first call website_get_repair_state and wait for its result. The browser asks the visitor to confirm. Demo only: no payment is taken and no technician is sent. Returns the booking with its code, such as RC-XXXX.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "fault", "date", "timeSlot", "name"],
        properties: {
          applianceId: SiteActions.applianceField(),
          fault: { type: "string", minLength: 3, maxLength: 200, description: "The fault in the visitor's words." },
          date: { type: "string", format: "date", description: "Repair date the visitor wants, YYYY-MM-DD, today or later." },
          timeSlot: { type: "string", enum: TIME_SLOTS.slice(), description: "Time slot the visitor wants." },
          name: { type: "string", minLength: 2, maxLength: 80, description: "The contact name the visitor gave." },
        },
      },
      execute: SiteActions.placeBooking,
    };
  }

  static placeBooking(args) {
    return App.page.placeBooking(args);
  }

  static lookUpBookingAction() {
    return {
      name: "look_up_booking",
      description: "Find a demo booking by its code and the contact name on it, as the Find my booking form does. Returns the booking and its status, or ok false when no booking matches. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["code", "name"],
        properties: {
          code: { type: "string", maxLength: 12, description: "Booking code the visitor gave, such as RC-XXXX." },
          name: { type: "string", maxLength: 80, description: "The contact name on the booking, as the visitor gave it." },
        },
      },
      execute: SiteActions.lookUpBooking,
    };
  }

  static lookUpBooking(args) {
    return App.page.lookUpBooking(args.code, args.name);
  }
}

export const registerActions = SiteActions.registerActions;
