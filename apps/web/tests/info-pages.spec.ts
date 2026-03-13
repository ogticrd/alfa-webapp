import { test, expect } from "@playwright/test";

test("preguntas frecuentes carga contenido principal", async ({ page }) => {
  await page.goto("/preguntas-frecuentes");

  await expect(page.getByRole("heading", { name: "Preguntas Frecuentes" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Reportar incidencia" }),
  ).toBeVisible();
});

test("privacidad muestra la política y secciones", async ({ page }) => {
  await page.goto("/privacidad");

  await expect(
    page.getByRole("heading", { name: "Política de Privacidad y Términos de Uso" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "1. Información que recopilamos" }),
  ).toBeVisible();
});
