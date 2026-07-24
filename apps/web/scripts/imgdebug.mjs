import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage();
page.on("requestfailed", (r) => console.log("FAIL:", r.url().slice(0,90), r.failure()?.errorText));
page.on("response", (r) => { if (r.url().includes("photos")) console.log("RESP:", r.status(), r.url().slice(0,90)); });
await page.goto("http://localhost:3002/directorios/clinicas", { waitUntil: "networkidle", timeout: 30000 }).catch(e => console.log("nav:", e.message));
const imgs = await page.$$eval("img", els => els.map(e => ({src: e.src.slice(0,90), ok: e.complete && e.naturalWidth > 0})));
console.log(imgs);
await browser.close();
