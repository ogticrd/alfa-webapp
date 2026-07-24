import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto("http://localhost:3003/directorios/clinicas", { waitUntil: "load" });
const count0 = await page.locator("text=/Resultados \\(/").textContent();
console.log("inicial:", count0?.trim());

// 1. Buscador
await page.getByLabel("Buscar").fill("San Mart");
await page.getByRole("button", { name: "Buscar", exact: true }).click();
await page.waitForURL("**search=San*");
await page.waitForTimeout(800);
console.log("busqueda:", (await page.locator("text=/Resultados \\(/").textContent())?.trim(),
  "| URL:", page.url().split("?")[1]);

// 2. Limpiar
await page.getByRole("button", { name: "Limpiar" }).click();
await page.waitForTimeout(800);

// 3. Filtro por etiqueta
await page.locator("button").filter({ hasText: "Todas las etiquetas" }).click();
await page.getByRole("option", { name: "Urgencias 24h" }).click();
await page.getByRole("button", { name: "Buscar", exact: true }).click();
await page.waitForTimeout(800);
console.log("etiqueta:", (await page.locator("text=/Resultados \\(/").textContent())?.trim(),
  "| URL:", page.url().split("?")[1]);

// 4. Filtro por zona
await page.getByRole("button", { name: "Limpiar" }).click();
await page.waitForTimeout(500);
await page.locator("button").filter({ hasText: "Cualquier zona" }).click();
await page.getByRole("option", { name: "Santo Domingo Este" }).click();
await page.getByRole("button", { name: "Buscar", exact: true }).click();
await page.waitForTimeout(800);
console.log("zona:", (await page.locator("text=/Resultados \\(/").textContent())?.trim(),
  "| URL:", page.url().split("?")[1]);

await browser.close();
