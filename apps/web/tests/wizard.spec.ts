import { test, expect } from "@playwright/test";

test("wizard navega pasos, muestra secciones y confirma reporte", async ({ page }) => {
  await page.goto("/reportar");

  await expect(page.getByRole("heading", { name: "¿Que deseas reportar?" })).toBeVisible();
  await page.getByRole("button", { name: /Maltrato Animal/ }).click();
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByText("Tipo de reporte seleccionado:")).toBeVisible();
  await expect(page.getByText("Maltrato Animal")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Cuentanos que ocurrio" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { name: "Ubicacion del incidente" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { name: "Datos para notificaciones" }),
  ).toBeVisible();

  await page.locator("button[aria-pressed]").click();
  await expect(page.getByText("Datos personales")).toBeVisible();

  await page.getByLabel("Cédula").fill("0000000000");
  await page.getByRole("button", { name: "Validar" }).click();
  await expect(page.getByText("Su primer nombre es")).toBeVisible();

  await page.getByRole("button", { name: "Enviar Reporte" }).click();
  await expect(page.getByRole("heading", { name: "Reporte recibido" })).toBeVisible();
  await expect(page.getByText("ID del Reporte:")).toBeVisible();
});
