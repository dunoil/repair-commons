// The actions this site shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
// Reads use the shared repair data with a fresh view. The write is shared through
// bridge/write-window.js, so a partner's visitor confirms it in this site's window.
import { APPLIANCES, PAGE_FACTS, lookUpBooking, loadBookings, todayISO, TIME_SLOTS } from "../repair-data.js";
import { WriteWindow } from "./write-window.js";

class BridgeActions {
  static CALLERS = [
    "http://127.0.0.1:8080",
    "https://dunoil.github.io",
  ];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.lookUpBookingAction());
    actions.register(WriteWindow.definition());
  }

  static readStateAction() {
    return {
      name: "get_booking_state",
      description: "Read the booking site data: today, the 6 appliances that can be booked, the open time slots, and the page facts, including links to Repair Triage and the Parts Library. It does not show any visitor's bookings or form entries.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    return {
      today: todayISO(),
      site: "Repair Commons Repair Booking",
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name })),
      timeSlots: TIME_SLOTS,
      pageFacts: { contact: PAGE_FACTS.contact, triagePage: "../", partsPage: "../parts/", noPayment: "No payment is taken on this site." },
    };
  }

  static lookUpBookingAction() {
    return {
      name: "look_up_booking",
      description: "Find a demo booking by its code and the contact name on it. Returns the booking and its status, or ok false when no booking matches. Changes nothing. Note: bookings made in this site's window are kept in this site's browser storage, so a lookup from another site sees only bookings made in that window.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["code", "name"],
        properties: {
          code: { type: "string", maxLength: 12, description: "Booking code, such as RC-XXXX." },
          name: { type: "string", maxLength: 80, description: "The contact name on the booking." },
        },
      },
      execute: BridgeActions.lookUpBooking,
    };
  }

  static lookUpBooking(args) {
    return lookUpBooking(loadBookings(), args.code, args.name);
  }
}

export const registerActions = BridgeActions.registerActions;
