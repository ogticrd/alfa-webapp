import { chromium } from "playwright";
const OUT = process.env.OUT;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto("http://localhost:3000/login", { waitUntil: "load" });
await page.screenshot({ path: `${OUT}/bo-login.png`, fullPage: true });

await page.fill('input[type="email"]', "admin@alfa.local");
await page.fill('input[type="password"]', "Alfa2026!");
await page.click('button[type="submit"]');
await page.waitForURL("**/", { timeout: 15000 });
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/bo-bandeja.png`, fullPage: true });

// detalle del primer reporte
await page.locator("table a").first().click();
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/bo-detalle.png`, fullPage: true });

await page.goto("http://localhost:3000/directories", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/bo-directorios.png`, fullPage: true });

await page.goto("http://localhost:3000/inbox", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/bo-inbox.png`, fullPage: true });

await page.goto("http://localhost:3000/audit", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/bo-audit.png`, fullPage: true });

await browser.close();
console.log("6 capturas listas");
