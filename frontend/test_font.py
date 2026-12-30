"""With Python Playwright and Chromium installed, run python test_font.py
against npm run build && npm start on a machine without Inter.
"""

from shutil import which

from playwright.sync_api import sync_playwright


def test_rendered_inter():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page()
        page.route(
            "**/*-calculate-single.modal.run/**",
            lambda route: route.fulfill(json={
                "reported_salt": 5000,
                "salt_deduction": 5000,
                "larger_of_state_sales_or_income_tax": 3000,
                "federal_income_tax": 8000,
            }),
        )
        page.route(
            "**/*-axis.modal.run/**",
            lambda route: route.fulfill(json={
                "axis_values": [0, 5000, 10000],
                "salt_deduction": [0, 5000, 10000],
            }),
        )
        page.goto("http://localhost:3000/us/salternative")
        page.get_by_role("button", name="Calculate", exact=True).press("Enter")
        page.get_by_text("SALT and federal income tax", exact=True).wait_for()
        page.get_by_role("button", name="Next", exact=True).press("Enter")
        targets = {
            "heading": page.get_by_text("SALTernative", exact=True),
            "axis": page.locator("svg text").filter(has_text="Reported SALT"),
        }
        for target in targets.values():
            target.wait_for()
        page.evaluate("() => document.fonts.ready")

        # Computed styles alone cannot tell us which face painted the glyphs.
        session = page.context.new_cdp_session(page)
        session.send("DOM.enable")
        session.send("CSS.enable")
        root = session.send("DOM.getDocument")["root"]["nodeId"]
        rendered = {}
        for name, target in targets.items():
            target.evaluate("(el, name) => el.dataset.fontTest = name", name)
            node = session.send("DOM.querySelector", {
                "nodeId": root, "selector": f'[data-font-test="{name}"]',
            })
            rendered[name] = session.send("CSS.getPlatformFontsForNode", node)["fonts"]
        browser.close()
        for fonts in rendered.values():
            assert fonts and all(
                font["isCustomFont"] and font["familyName"] == "Inter"
                and font["glyphCount"] > 0 for font in fonts
            ), rendered


if __name__ == "__main__":
    test_rendered_inter()
