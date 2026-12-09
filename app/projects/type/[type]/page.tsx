import { notFound } from "next/navigation";
import { Collection } from "@/components/ui/Collection";
import { getProjects, getPropertyTypes } from "@/lib/erp";
import { meta, pattern } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getPropertyTypes()).map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const types = await getPropertyTypes();
  const t = types.find((x) => x.slug === type);
  return t ? meta({ ...pattern.collection(t.label), path: `/projects/type/${t.slug}` }) : {};
}

export default async function TypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const types = await getPropertyTypes();
  const t = types.find((x) => x.slug === type);
  if (!t) notFound();
  const res = await getProjects({ type, page_length: 100 });
  const path = `/projects/type/${t.slug}`;
  return (
    <Collection
      path={path}
      crumbs={[{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: t.label, path }]}
      h1={`${t.label} Projects in Ahmedabad`}
      lead={`${res.total} ${t.label.toLowerCase()} project${res.total === 1 ? "" : "s"} listed with Space Factor across West Ahmedabad.`}
      projects={res.items}
      related={types.filter((x) => x.slug !== t.slug).map((x) => ({ label: `${x.label} projects`, href: `/projects/type/${x.slug}` }))}
    />
  );
}
