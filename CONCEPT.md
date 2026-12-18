# Repair Commons: Concept

Open Agentic Web Challenge entry by Duan (@dunoil). Registered solo on Devpost, 27 Nov 2026. Deadline 12 Jan 2027 00:00 WITA (11 Jan 2027 16:00 UTC). Prize pool $13,000: 1st $5,000 cash plus $1,500 Otari credit, 2nd $3,000 plus $750, 3rd $2,000 plus $500.

## Problem

A broken household appliance leaves a household stuck with three separate questions, usually on three separate places: what is wrong with it, which spare part does it need and is that part in stock, and when can a repair visit happen. Repair shops answer by phone, parts sellers list stock in a catalogue, and booking is a third form. A visitor has to carry the fault description between them, and each step can invent a different answer.

## Audience

Households with a broken rice cooker, fan, kettle, washing machine, refrigerator, or blender, who want a plain answer before they spend money. No account, no app install, no payment on the site. The visitor brings their own LLM key (BYOK, hosted Otari by default), so the site host pays nothing for model calls.

## The three agents

Repair Commons is one public site with three small agentic sites that call each other in the visitor browser, following MVP Profile 0.3 of the Open Agentic Web spec.

1. Repair Triage, at the site root. Front agent `repair_assistant`, network `repair_triage`. It diagnoses a broken appliance from symptoms, gives safe checks and a safety warning, estimates the likely fault and cost range, and can book a demo repair. Site actions: `get_repair_state`, `diagnose_appliance`, `search_parts`, `quote_repair`, `fill_booking_form`, `place_booking` (gated by a confirmation dialog), `look_up_booking`.
2. Parts Library, at `parts/`. Front agent `parts_assistant`, network `parts_library`. It answers whether a named spare part is in stock, its price in USD, and which appliances it fits, and prices a repair with that part. Site actions: `get_parts_state`, `search_parts`, `quote_repair`. It calls no partner site.
3. Repair Booking, at `booking/`. Front agent `booking_assistant`, network `repair_booking`. It fills and confirms a demo repair booking (appliance, fault, date, time slot, contact name) through site actions, with a confirmation dialog before any booking, and finds a booking by code and name. Site actions: `get_booking_state`, `fill_booking_form`, `place_booking` (gated), `look_up_booking`, plus `request_booking`, a bridge only write that partner sites use.

## Peer linking

The triage agent lists both peer networks by URL in its `tools` and names them in `link_labels`:

- `http://localhost:8081/parts_library` (local), production `https://dunoil.github.io/repair-commons/parts/parts_library`
- `http://[::1]:8083/repair_booking` (local), production `https://dunoil.github.io/repair-commons/booking/repair_booking`

Its manifest sets `peer_policy` to `closed` and `allowed_peers` to the two peer origins only. Before anything is sent to a peer, the visitor agrees on a consent card that shows the partner label, host, and the first 140 characters of the request. The peer network then runs in the visitor browser, on the visitor key and model, within the triage step limit. The agent is told never to put names, emails, phone numbers, or booking codes in a peer request.

What each peer shares, through its `bridge/bridge-actions.js`:

- Parts Library shares reads only: `get_parts_state`, `search_parts`, `quote_repair`. Callers are the triage origin and the production origin.
- Repair Booking shares reads (`get_booking_state`, `look_up_booking`) and one write, `request_booking`, through `bridge/write-window.js`. The write opens a window on the Booking site, where the visitor checks the booking and types their own name. The calling chat gets back only the booking code and a summary, never the name typed. Callers are the triage origin and the production origin only, never `*`.

Parts and Booking call no partners, so they have empty `allowed_peers` and closed peer policy.

Local serving uses three host names, as in the Marrow Point example in the spec repo: triage on `127.0.0.1:8080`, parts on `localhost:8081`, booking on `[::1]:8083`. This keeps their key cookies apart and makes the consent cards appear. Each site is self contained: the shared data, styles, demo chat, and scroll helper are copied into each site folder, so the skill server sends the CORS header on every public file. Keep the copies identical; see README.md. On GitHub Pages all three live under one origin, so peer calls need no consent card (same origin, per the runtime), and Parts and Booking never call back to Triage, so the call back trap in the skill notes does not apply. Before deploy, the partner URLs in `repair_triage.hocon`, its `link_labels`, and its manifest `allowed_peers` must be swapped to the production https URLs and rebuilt. See README.md.

## Grounded data

All facts come from `repair-data.js`, one shared module, never invented by an agent:

- 6 appliances, each with 3 to 4 symptoms: rice cooker, standing fan, electric kettle, washing machine, refrigerator, blender. Each symptom carries a likely fault, a likely part, safe checks, a safety warning, a cost range, and whether a careful owner may try it.
- 16 spare parts with USD prices and stock counts. 14 in stock, 2 low stock (fan motor, 3 left; washer door seal, 2 left), 1 out of stock (kettle window seal ring, restock in 2 weeks).
- Repair pricing: service fee $15, labour $25 to $45, plus the part price. Time slots 09:00, 11:00, 14:00, 16:00.

## What is demo only

- Bookings are stored only in the visitor browser localStorage, under the key `repair-commons-bookings-v1`. No server, no email, no SMS, no real technician is sent.
- No payment is taken anywhere. No part is shipped.
- A booking made through the peer write window lives in the Booking site browser storage, in that window, and is not visible on the Triage page. That follows the spec skill template for a static site with no server.
- Demo mode: when no LLM key is set, each page shows a labelled demo chat that answers rule based questions from the site data only, with no LLM call. When a key is set, the demo section hides and the browser runtime chat is used. Demo mode is a page layer in `demo-chat.js`, not part of the agent network: the HOCON networks contain no demo mode, per the skill rules.

## Judging fit

- Technological Implementation: three conforming networks built with the skill build script, validated with `build_network.mjs --check`, cross site calls through the runtime, site actions with argument validation and confirmation for the irreversible booking.
- Design: one complete product experience across three pages, with manual forms that work without the assistant, and the assistant sharing the same page functions.
- Potential Impact: a real, common household problem, with safe advice first (unplug, stop on burning smell or water near electrics) and honest limits (out of stock stays out of stock, sealed parts are not opened).
- Quality of the Idea: the repair journey is split across three sites on purpose, so the entry demonstrates the core of the challenge, agents discovering and calling each other, instead of a single chat page.

## What is genuinely new

Repair Commons shares nothing with AgentSeal (hire an agent by name, BNB escrow), Tanda (freelancer payout desk), BadgeGate (verified agent hire gate), PanenLens (plant diagnosis), RangeShield (EV fleet range guardian), or OnboardLift (onboarding variant test). No escrow, no hiring, no plant diagnosis, no EV fleet, no payments. The repair triage, parts, and booking split is new for this project.

## Open points

- Live browser test with a real Otari key has not been done yet. It needs a key with a low spending limit, entered by the owner in AI model settings.
- Screenshots and the under 2 minute demo video are not done yet. The video needs Duan own voice explaining the project in the browser.
- GitHub Pages deploy has not been done yet. See README.md for the exact steps, including the production URL swap.
