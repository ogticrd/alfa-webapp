import { notFound } from "next/navigation";
import DirectoryCategoryPage from "../../../components/public/directory-category-page";
import { getDirectoryCategory } from "../../../lib/public-site";

export default async function RefugiosPage() {
  const category = await getDirectoryCategory("refugios");

  if (!category) {
    notFound();
  }

  return <DirectoryCategoryPage category={category} />;
}
