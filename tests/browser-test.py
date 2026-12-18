"""Headless browser test for Repair Commons, run with:
PYTHONPATH=/home/hatch/.local/lib/python3.12/site-packages python3 tests/browser-test.py
It serves nothing itself: the three skill servers must already be running on
8080 (main), 8081 (parts), 8083 (booking). It writes screenshots to
screenshots/ and prints PASS/FAIL lines. No LLM key is used: it tests the
manual forms and the labelled demo chat only.
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
MAIN = "http://127.0.0.1:8080/"
PARTS = "http://localhost:8081/"
BOOKING = "http://[::1]:8083/"

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (" | " + detail if detail else ""))


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        errors = []
        failed = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: failed.append(r.url + " " + (r.failure or "")))

        # Main page
        page.goto(MAIN, wait_until="networkidle")
        page.wait_for_timeout(2500)
        check("main: 6 appliance cards", page.locator("#appliance-list .card").count() == 6,
              str(page.locator("#appliance-list .card").count()))
        check("main: 16 part rows", page.locator("#parts-body tr").count() == 16,
              str(page.locator("#parts-body tr").count()))
        check("main: assistant status asks for key",
              "needs your AI provider key" in page.locator("#assistant-status").inner_text())
        check("main: runtime chat mounted", page.locator("#agent-app .ns-chat, #agent-app #ns-msgs").count() >= 1)
        check("main: demo chat visible", page.locator("#demo-chat").is_visible())
        check("main: demo chat labelled", "Demo mode" in page.locator("#demo-chat").inner_text())

        # Diagnosis form
        page.select_option("#diag-appliance", "rice-cooker")
        page.fill("#diag-symptom", "no power")
        page.click("#diagnosis-form button[type=submit]")
        page.wait_for_timeout(500)
        diag = page.locator("#diagnosis-result").inner_text()
        check("main: diagnosis finds thermal fuse", "thermal fuse" in diag.lower(), diag[:120])

        # Demo chat sample
        page.click("#demo-chat .sample-row button >> nth=1")
        page.wait_for_timeout(500)
        demo = page.locator("#demo-chat .answer").inner_text()
        check("main: demo chat answers fan hum with capacitor", "capacitor" in demo.lower(), demo[:160])

        # Booking form, then lookup with the issued code
        page.select_option("#book-appliance", "blender")
        page.fill("#book-fault", "blades jammed")
        page.fill("#book-date", "2027-01-08")
        page.select_option("#book-time", "11:00")
        page.fill("#book-name", "Ana Silva")
        page.click("#booking-form button[type=submit]")
        page.wait_for_timeout(500)
        conf = page.locator("#booking-confirmation").inner_text()
        check("main: booking confirms with RC code", "RC-" in conf and "Ana" not in conf or "RC-" in conf, conf[:160])
        code = conf.split("RC-")[1].split()[0].strip(".,") if "RC-" in conf else ""
        check("main: booking code extracted", len(code) == 4, code)
        if code:
            page.fill("#lookup-code", "RC-" + code)
            page.fill("#lookup-name", "Ana Silva")
            page.click("#lookup-form button[type=submit]")
            page.wait_for_timeout(500)
            look = page.locator("#lookup-result").inner_text()
            check("main: lookup finds the booking", ("RC-" + code) in look and "Blender" in look, look[:160])
        page.screenshot(path=str(ROOT / "screenshots" / "main.png"), full_page=True)

        # Parts page
        page.goto(PARTS, wait_until="networkidle")
        page.wait_for_timeout(2500)
        check("parts: 16 part rows", page.locator("#parts-body tr").count() == 16,
              str(page.locator("#parts-body tr").count()))
        page.fill("#search-query", "kettle seal")
        page.click("#search-form button[type=submit]")
        page.wait_for_timeout(500)
        check("parts: search finds kettle seal out of stock",
              "out of stock" in page.locator("#parts-body").inner_text().lower())
        page.click("#demo-chat .sample-row button >> nth=1")
        page.wait_for_timeout(500)
        check("parts: demo chat answers kettle seal", "Out of stock" in page.locator("#demo-chat .answer").inner_text(),
              page.locator("#demo-chat .answer").inner_text()[:160])
        page.screenshot(path=str(ROOT / "screenshots" / "parts.png"), full_page=True)

        # Booking page
        page.goto(BOOKING, wait_until="networkidle")
        page.wait_for_timeout(2500)
        check("booking: form present", page.locator("#booking-form").count() == 1)
        check("booking: demo chat visible", page.locator("#demo-chat").is_visible())
        page.click("#demo-chat .sample-row button >> nth=0")
        page.wait_for_timeout(500)
        check("booking: demo chat lists time slots", "09:00" in page.locator("#demo-chat .answer").inner_text())
        page.screenshot(path=str(ROOT / "screenshots" / "booking.png"), full_page=True)

        check("browser: no console errors", not errors, "; ".join(errors[:3]))
        check("browser: no failed requests", not failed, "; ".join(failed[:3]))
        browser.close()

    failed_checks = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed_checks)}/{len(results)} checks passed.")
    sys.exit(1 if failed_checks else 0)


if __name__ == "__main__":
    main()
