import { test, expect } from "@playwright/test";

test("landing muestra hero, secciones clave y CTAs", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Reporta una incidencia y activa la atención" }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: "Reportar incidencia" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Directorios" })).toBeVisible();

  await expect(page.getByRole("heading", { name: "¿Qué es ALFA?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Cómo funciona?" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "¿Con quiénes trabajamos?" }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Ver directorio completo" }),
  ).toBeVisible();
});
