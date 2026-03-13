import { test, expect } from "@playwright/test";

test("directorios muestra cards y CTA", async ({ page }) => {
  await page.goto("/directorios");

  await expect(page.getByRole("heading", { name: "Directorios" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver directorio" })).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: "Recomendar institución" }),
  ).toBeVisible();
});

test("subdirectorios muestran filtros y encabezados", async ({ page }) => {
  await page.goto("/directorios/albergues");
  await expect(page.getByRole("heading", { name: "Albergues" })).toBeVisible();
  await expect(page.getByPlaceholder("Buscar...")).toBeVisible();

  await page.goto("/directorios/clinicas");
  await expect(
    page.getByRole("heading", { name: "Clínicas Veterinarias" }),
  ).toBeVisible();

  await page.goto("/directorios/refugios");
  await expect(
    page.getByRole("heading", { name: "Refugios y Casas de Adopción" }),
  ).toBeVisible();
});
