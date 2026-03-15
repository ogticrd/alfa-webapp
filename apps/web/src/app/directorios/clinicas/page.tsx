import { notFound } from "next/navigation";
import DirectoryCategoryPage from "../../../components/public/directory-category-page";
import { getDirectoryCategory } from "../../../lib/public-site";

export default async function ClinicasPage() {
  const category = await getDirectoryCategory("clinicas");

  if (!category) {
    notFound();
  }

  return <DirectoryCategoryPage category={category} />;
}
