# Repair Commons: README

Repair Commons is the Open Agentic Web Challenge entry by Duan (@dunoil): three linked agentic sites for household appliance repair, built to MVP Profile 0.3 of the Open Agentic Web spec. See CONCEPT.md for the concept, the peer linking design, and what is demo only.

## Layout

```
repair-commons/
  index.html, script.js, site.js, site-actions.js   Repair Triage (root)
  repair-data.js                                     Shared grounded data and rules
  demo-chat.js                                       Rule based demo chat, used only with no key
  chat-follow.js                                     Chat scroll helper, copied from the spec example
  styles.css                                         Shared styles, including the assistant styles
  repair_triage.hocon                                Network source, built by build_network.mjs
  repair_triage.network.json                         Generated resolved network, do not edit by hand
  agent-manifest.json, links.json, agent-mcp.json    Public agent files (agent-mcp.json generated)
  .well-known/                                       Generated discovery files, do not edit by hand
  bridge/bridge-actions.js                           Reads shared with other agent sites
  runtime/                                           Browser runtime, copied unchanged from the skill
  parts/                                             Parts Library site (same layout, network parts_library)
  booking/                                           Repair Booking site (same layout, network repair_booking)
```

The runtime in each `runtime/` folder is a copy of `spec-upstream/skills/agentify-website/runtime/`. Do not edit it. The shared files `repair-data.js`, `styles.css`, `demo-chat.js`, and `chat-follow.js` are copied into `parts/` and `booking/` as well, so each site is self contained and the skill server sends CORS on its public files. The root copies are the source of truth: after any change to one, copy it to the other two folders and check with `diff repair-commons/repair-data.js repair-commons/parts/repair-data.js` (and the same for the other files and folders). The generated files (`*.network.json`, `agent-mcp.json`, `.well-known/`, `bridge/action-bridge.html`, `bridge/agent-manifest.json`) are written by the build script. Change the `.hocon` or the manifest and rebuild, never the generated files by hand.

## Setup

Requirements: Node.js 22 or newer, Python 3 for the simple static check. No install step and no dependencies.

## Serve locally

Serve the three sites on three host names, as in the Marrow Point example, so their key cookies stay apart and the consent cards appear. Run each in its own terminal, from the project root `~/workspace/open-agentic-web-challenge/`:

```shell
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons --port 8080 --open-as 127.0.0.1
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons/parts --port 8081 --open-as localhost
node spec-upstream/skills/agentify-website/scripts/serve_site.mjs repair-commons/booking --host ::1 --port 8083
```

Then open:

- Triage: http://127.0.0.1:8080/
- Parts Library: http://localhost:8081/
- Repair Booking: http://[::1]:8083/

The skill server sends the CORS header on the public agent files, so the sites can call each other. Plain `python3 -m http.server` does not send that header, so use it only for a quick file check, not for peer calls.

## Test

Build and check each network (from the project root):

```shell
node spec-upstream/skills/agentify-website/scripts/build_network.mjs repair-commons/repair_triage.hocon --manifest repair-commons/agent-manifest.json --check
node spec-upstream/skills/agentify-website/scripts/build_network.mjs repair-commons/parts/parts_library.hocon --manifest repair-commons/parts/agent-manifest.json --check
node spec-upstream/skills/agentify-website/scripts/build_network.mjs repair-commons/booking/repair_booking.hocon --manifest repair-commons/booking/agent-manifest.json --check
```

Rebuild (without `--check`) after any change to a `.hocon` or a manifest. It writes the network JSON, `agent-mcp.json`, `.well-known/`, and the bridge files.

Check the partners, with all three servers running:

```shell
node spec-upstream/skills/agentify-website/scripts/check_partner.mjs http://localhost:8081/parts_library --origin http://127.0.0.1:8080
node spec-upstream/skills/agentify-website/scripts/check_partner.mjs http://[::1]:8083/repair_booking --origin http://127.0.0.1:8080
node spec-upstream/skills/agentify-website/scripts/check_partner.mjs http://127.0.0.1:8080/repair_triage
```

Check the data and booking rules without a browser:

```shell
node --input-type=module -e "import('./repair-commons/repair-data.js').then(m => { console.log(m.diagnose('rice-cooker','no power')); console.log(m.searchParts('fan capacitor')); console.log(m.quoteRepair('washing-machine','washer-drain-pump')); })"
```

Try it in the browser, with no key first: the demo chat under the assistant answers from the site data. Sample queries:

- Triage: "My rice cooker has no power", "My fan hums but does not spin", "How much to fix a washing machine that will not drain?"
- Parts: "fan capacitor", "kettle seal" (out of stock), "washer drain pump"
- Booking: "What time slots are open?", "How much is the service fee?"

Then, with your own key: open AI model settings, choose hosted Otari, paste a key with a low spending limit, save and start, and try the same queries in the full assistant. Ask it to check a part (it should show a consent card for Parts Library) and to book a repair (it should show the confirmation dialog, then a booking code). Use a key with a low spending limit, and delete the saved setup and close the tab when done: the tab keeps using the key until it is closed.

## Deploy to GitHub Pages

1. Create a public repo for the entry (owner step, not done in this build). Suggested name: `repair-commons`.
2. Before deploy, swap the local partner URLs for the production URLs, in `repair_triage.hocon` (`tools` and `link_labels`) and in `repair-commons/agent-manifest.json` (`allowed_peers`):
   - `http://localhost:8081/parts_library` becomes `https://dunoil.github.io/repair-commons/parts/parts_library`
   - `http://[::1]:8083/repair_booking` becomes `https://dunoil.github.io/repair-commons/booking/repair_booking`
   - `allowed_peers` becomes `["https://dunoil.github.io"]`
   Also update `bridge/bridge-actions.js` CALLERS in `parts/` and `booking/` if the production origin changes: they already list `https://dunoil.github.io`.
3. Rebuild all three networks with the build script, so the generated files carry the production URLs.
4. Publish the `repair-commons/` folder as the Pages site (repo root, or a `docs/` folder, or a `gh-pages` branch). The site URL is then `https://dunoil.github.io/repair-commons/`, with Parts at `.../parts/` and Booking at `.../booking/`.
5. Serve the public agent files with `Access-Control-Allow-Origin: *` (GitHub Pages does this for static files by default for the usual case; verify with `curl -I` on `agent-manifest.json` after deploy). Use HTTPS.
6. Re-run the `check_partner.mjs` commands against the production URLs, and test the full assistant live with a low limit Otari key.
7. Add the site to the spec repo list of Agentic Websites with a pull request to `docs/agentic_websites.md` (optional, encouraged by the challenge).

## Limits, known

- Static hosting only. Bookings live in the visitor browser localStorage. A booking made through the peer write window lives in the Booking site storage, in that window, and is not visible on the Triage page.
- The runtime chat needs a visitor LLM key. Without one, only the labelled demo chat works.
- On GitHub Pages all three sites share one origin, so peer calls show no consent card (same origin). Parts and Booking never call back to Triage.
- The LLM provider must allow requests from the browser (CORS). Hosted Otari does.
- The network files, including agent instructions, are public by design. Keep keys out of them.
