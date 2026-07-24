import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3003";
const OUT = process.env.OUT ?? "/tmp/shots";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));

await page.goto(`${BASE}/reportar`, { waitUntil: "load" });

// Paso 1
await page.getByRole("button", { name: /Animal Perdido/ }).click();
await page.getByRole("button", { name: "Continuar" }).click();

// Paso 2
await page
  .getByPlaceholder("Describe con detalle lo que ocurrió...")
  .fill("Prueba E2E: perro perdido con collar azul en el sector de prueba.");
await page.getByRole("button", { name: "Continuar" }).click();

// Paso 3: mapa + geocodificación inversa
await page.waitForTimeout(2500);
console.log("esperando autocompletado de dirección (Nominatim)…");
await page.waitForTimeout(3500);
const addr = await page.getByLabel(/Dirección/).inputValue();
const city = await page.getByLabel("Ciudad").inputValue();
console.log("dirección autocompletada:", JSON.stringify(addr), "| ciudad:", JSON.stringify(city));
if (!addr) await page.getByLabel(/Dirección/).fill("Calle Prueba 1, Naco");

// Provincia: combobox buscable
await page.getByRole("combobox").click();
await page.getByPlaceholder("Buscar provincia…").fill("dist");
await page.getByRole("option", { name: "Distrito Nacional" }).click();
console.log("provincia seleccionada: Distrito Nacional");
await page.screenshot({ path: `${OUT}/e2e-new-step3.png`, fullPage: true });
await page.getByRole("button", { name: "Continuar" }).click();

// Paso 4: toggle + máscara de cédula
await page.getByRole("switch").click();
await page.getByPlaceholder("000-0000000-0").pressSequentially("00112345678999");
const ced = await page.getByPlaceholder("000-0000000-0").inputValue();
console.log("cédula tras teclear 14 dígitos:", ced, ced === "001-1234567-8" ? "(máscara OK)" : "(MAL)");
await page.getByPlaceholder("Ingrese su correo electrónico").fill("e2e-nuevo@test.do");
await page.getByRole("checkbox").click();
await page.screenshot({ path: `${OUT}/e2e-new-step4.png`, fullPage: true });
await page.getByRole("button", { name: "Enviar Reporte" }).click();

await page.waitForSelector("text=Reporte recibido", { timeout: 20000 });
const id = await page.locator("text=/INC-[A-Z0-9]{8}/").first().textContent();
console.log("REPORTE CREADO:", id?.trim());
await browser.close();
