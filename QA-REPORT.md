# Repair Commons QA report

Date: 27 Nov 2026. Local build only, no key used, demo mode only.

## How to reproduce

Serve the three sites (each its own root, so the skill server sends CORS on
its public files):

```
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons --port 8080 --open-as 127.0.0.1
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons/parts --port 8081 --open-as localhost
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons/booking --host ::1 --port 8083
```

Then run the headless browser test, which uses the cached Playwright Chromium
and takes no new browser download:

```
PYTHONPATH=/home/hatch/.local/lib/python3.12/site-packages python3 repair-commons/tests/browser-test.py
```

## Final result: 19/19 checks passed

- Main page: 6 appliance cards, 16 part rows, assistant status asks for the
  AI provider key, runtime chat mounted, demo chat visible and labelled.
- Diagnosis form: rice cooker, "no power" returns "Blown thermal fuse or
  loose power cord.", part rice cooker thermal fuse $4, estimate $29 to $49.
- Demo chat: "My fan hums but does not spin" returns "Failed start
  capacitor.", part fan start capacitor 2uF $6, in stock, estimate $31 to $47.
- Booking form: blender, blades jammed, 2027-01-08 at 11:00, Ana Silva,
  confirms as RC-3HUX (code changes per run), estimated total $50 to $70,
  no payment taken. Lookup by code plus name finds it.
- Parts page: 16 part rows, search "kettle seal" returns 4 matches,
  including the kettle window seal ring, $5, 0, out of stock, restock in
  2 weeks. Demo chat answers the same query with the four matching parts.
- Booking page: form present, demo chat visible, "What time slots are open?"
  answers 09:00, 11:00, 14:00, 16:00.
- Browser: zero console errors, zero failed requests.
- Screenshots in `screenshots/`: main.png, parts.png, booking.png. All three
  were read and verified visually: cards, tables, forms, the assistant
  panel listing the two partner networks, and the labelled demo chat.

## Other checks, all passed

- Build and `--check` for all three networks: exit 0, no warnings, no errors.
- `check_partner.mjs`: parts library callable from `http://127.0.0.1:8080`,
  repair booking callable from `http://127.0.0.1:8080`, triage callable from
  other sites.
- All 12 JSON files parse with `python3 -m json.tool`.
- No em dash or en dash in any project file outside `runtime/` (grep exit 1).
- Shared files (`repair-data.js`, `styles.css`, `demo-chat.js`,
  `chat-follow.js`, `favicon.svg`) are identical across the three site
  folders (`diff -q` clean).

## Bugs found and fixed during this QA pass

1. Parts and Booking pages rendered 0 part rows. Their servers served only
   their own folder, so `../repair-data.js` and `../styles.css` were 404.
   Fix: each site is now self contained, with the shared files copied into
   `parts/` and `booking/`. The root copies are the source of truth; the
   sync rule is in README.md.
2. A first attempt at fixing (1) by serving one root on three ports failed
   `check_partner.mjs`: the skill server only sends CORS on public files at
   the served root. That layout was reverted. The self contained layout
   passes all three partner checks.
3. Three console 404s were the missing favicon. Added `favicon.svg` to each
   site and a `<link rel="icon">` in each page.
4. Diagnosis and demo answers printed a double period ("cord.."). The fault
   strings already end with a period, so the added period was removed in
   `script.js` and in all three copies of `demo-chat.js`.

## Not tested here

- Live browser test with a real Otari key (needs a key with a low spending
  limit, entered by the owner in AI model settings). The consent card flow
  for Parts Library and Repair Booking, and the booking confirmation dialog,
  are validated by the build script, `check_partner.mjs`, and code
  inspection only, not by a live model call.
- GitHub Pages deploy (needs the production URL swap, a rebuild, and a
  public repo).
- The under 2 minute demo video (needs Duan own voice).
