// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// request_booking is shared with partner sites only: on this page it always
// refuses and points at the booking form, so the local assistant uses
// place_booking instead. Its real work happens in bridge/write-window.js.
import { App } from "./script.js";
import { APPLIANCES, TIME_SLOTS } from "./repair-data.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.fillBookingFormAction());
    actions.register(SiteActions.placeBookingAction());
    actions.register(SiteActions.lookUpBookingAction());
    actions.register(SiteActions.requestBookingAction());
  }

  static readStateAction() {
    return {
      name: "get_booking_state",
      description: "Read the booking site data and the page state: today, the 6 appliances that can be booked, the open time slots, the booking draft in the form, the latest booking made in this tab, and the page facts, including links to Repair Triage and the Parts Library. Call it before answering about bookings, dates, or time slots, and again in each turn that needs it.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.readState();
  }

  static bookingProperties() {
    return {
      applianceId: { type: "string", enum: APPLIANCES.map((a) => a.id), description: "Appliance id from website_get_booking_state." },
      fault: { type: "string", minLength: 3, maxLength: 200, description: "The fault in the visitor's words." },
      date: { type: "string", format: "date", description: "Repair date the visitor wants, YYYY-MM-DD, today or later." },
      timeSlot: { type: "string", enum: TIME_SLOTS.slice(), description: "Time slot the visitor wants." },
    };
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
        properties: { ...SiteActions.bookingProperties(), name: { type: "string", minLength: 2, maxLength: 80, description: "Contact name, if the visitor gave one. Optional." } },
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
      description: "Book a demo repair. First ask for any missing appliance, fault, date, time slot, or contact name. In the turn you call it, first call website_get_booking_state and wait for its result. The browser asks the visitor to confirm. Demo only: no payment is taken and no technician is sent. Returns the booking with its code, such as RC-XXXX.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "fault", "date", "timeSlot", "name"],
        properties: { ...SiteActions.bookingProperties(), name: { type: "string", minLength: 2, maxLength: 80, description: "The contact name the visitor gave." } },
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

  static requestBookingAction() {
    return {
      name: "request_booking",
      description: "Partner sites only. Never call it from this site: use website_place_booking here. On this page it always refuses, because a booking from another site is confirmed in this site's own window, not in this chat.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "fault", "date", "timeSlot"],
        properties: SiteActions.bookingProperties(),
      },
      execute: SiteActions.requestBooking,
    };
  }

  static requestBooking() {
    return { ok: false, reason: "Use the booking form on this page, or ask this site's assistant to place a booking. A booking from another site is confirmed in this site's own window." };
  }
}

export const registerActions = SiteActions.registerActions;
