import { test, expect } from "@playwright/test";

test("snapshot landing", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Reporta una incidencia y activa la atención" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("landing.png", { fullPage: true });
});

test("snapshot wizard paso 1 y confirmación", async ({ page }) => {
  await page.goto("/reportar");
  await expect(page.getByRole("heading", { name: "¿Que deseas reportar?" })).toBeVisible();
  await expect(page).toHaveScreenshot("wizard-step-1.png", { fullPage: true });

  await page.getByRole("button", { name: /Continuar/ }).click();
  await page.getByRole("button", { name: /Continuar/ }).click();
  await page.getByRole("button", { name: /Continuar/ }).click();
  await page.getByRole("button", { name: "Enviar Reporte" }).click();
  await expect(page.getByRole("heading", { name: "Reporte recibido" })).toBeVisible();
  await expect(page).toHaveScreenshot("wizard-confirmation.png", { fullPage: true });
});

test("snapshot directorios", async ({ page }) => {
  await page.goto("/directorios");
  await expect(page.getByRole("heading", { name: "Directorios" })).toBeVisible();
  await expect(page).toHaveScreenshot("directorios.png", { fullPage: true });
});
