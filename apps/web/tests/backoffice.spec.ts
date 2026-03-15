import { expect, test } from "@playwright/test";

test("backoffice redirige al admin y el dashboard carga", async ({ page }) => {
  await page.goto("/backoffice");

  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Admin ALFA")).toBeVisible();
});

test("cases usa tabla por defecto, permite tablero y abre filtros avanzados", async ({ page }) => {
  await page.goto("/admin/cases");

  await expect(page.getByRole("heading", { name: "Casos" })).toBeVisible();
  await expect(page.getByTestId("cases-table-view")).toBeVisible();

  await page.getByRole("button", { name: "Tablero" }).click();
  await expect(page.getByTestId("cases-board-view")).toBeVisible();

  await page.getByRole("button", { name: /Filtros avanzados/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Filtros avanzados" })).toBeVisible();
});

test("users abre el editor en slide-over", async ({ page }) => {
  await page.goto("/admin/users");

  await expect(page.getByRole("heading", { name: "Usuarios" })).toBeVisible();
  await expect(page.getByTestId("crud-list-panel")).toBeVisible();

  await page.getByRole("button", { name: "Nuevo usuario" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Crear usuario" })).toBeVisible();
});

test("detalle de caso vive en pantalla aparte, vuelve al maestro y permite modo edicion", async ({
  page,
}) => {
  await page.goto("/admin/cases/case-smoke-id");

  await expect(page.getByRole("link", { name: "Volver a casos" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Vista" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Edición" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Detalle del caso" })).toBeVisible();
  await expect(page.getByText("La edición, moderación y seguimiento aparecerán aquí.")).toBeVisible();

  await page.getByRole("button", { name: "Edición" }).click();
  await expect(
    page.getByText("Modo edición activo: puedes validar información, moderar evidencia y mover el caso."),
  ).toBeVisible();

  await page.getByRole("link", { name: "Volver a casos" }).click();
  await expect(page).toHaveURL(/\/admin\/cases$/);
  await expect(page.getByText("Bandeja maestra")).toBeVisible();
});
