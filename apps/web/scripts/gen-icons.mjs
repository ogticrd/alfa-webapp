import { chromium } from "playwright";
import { readFileSync } from "fs";

const svg = readFileSync("public/assets/imgGroup5.svg", "utf8");
const html = `<!doctype html><body style="margin:0"><div id="icon" style="width:512px;height:512px;background:#faf7f2;display:flex;align-items:center;justify-content:center">
<div style="width:340px">${svg.replace(/width="\d+" height="\d+"/, 'width="340" height="332"')}</div></div></body>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
await page.setContent(html);
await page.locator("#icon").screenshot({ path: "public/icon-512.png" });
await browser.close();
console.log("icon-512 generado");
