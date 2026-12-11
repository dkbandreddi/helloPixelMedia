"""Screenshot the hero at desktop and phone sizes, in light and dark mode.

Usage (from the project folder, with `npm run dev` or `npm run preview` running):
    pip install playwright && playwright install chromium
    python3 tools/screenshot.py [url]      # default http://127.0.0.1:5173/ ; writes shots/*.png

Prints any page errors. WebGL runs in software here, so frame rate is not representative.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5173/"
VIEWS = [("desktop-light", 1440, 900, "light"), ("desktop-dark", 1440, 900, "dark"), ("phone-light", 390, 844, "light")]

async def main():
    os.makedirs("shots", exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for name, w, h, mode in VIEWS:
            page = await browser.new_page(viewport={"width": w, "height": h})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            await page.goto(URL)
            if mode == "dark":
                await page.click("#tune")
                await page.select_option("#panel select >> nth=0", label="Dark cinematic")
                await page.click("#tune")
            await page.wait_for_timeout(9000)  # software WebGL is slow; let the entrance finish
            await page.screenshot(path=f"shots/{name}.png")
            print(name, "errors:", errors or "none")
            await page.close()
        await browser.close()

asyncio.run(main())
