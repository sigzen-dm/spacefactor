import { notFound } from "next/navigation";
import { Collection } from "@/components/ui/Collection";
import { getProjects } from "@/lib/erp";
import { STATUS_PAGES } from "@/lib/format";
import { meta, pattern } from "@/lib/seo";

export function generateStaticParams() {
  return STATUS_PAGES.map((s) => ({ status: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  const s = STATUS_PAGES.find((x) => x.slug === status);
  return s ? meta({ ...pattern.collection(s.label), path: `/projects/status/${s.slug}` }) : {};
}

export default async function StatusPage({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  const s = STATUS_PAGES.find((x) => x.slug === status);
  if (!s) notFound();
  const res = await getProjects({ status, page_length: 100 });
  const path = `/projects/status/${s.slug}`;
  return (
    <Collection
      path={path}
      crumbs={[{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: s.label, path }]}
      h1={`${s.label} Projects in Ahmedabad`}
      lead={`${res.total} ${s.label.toLowerCase()} project${res.total === 1 ? "" : "s"} listed with Space Factor across West Ahmedabad.`}
      projects={res.items}
      related={STATUS_PAGES.filter((x) => x.slug !== s.slug).map((x) => ({ label: `${x.label} projects`, href: `/projects/status/${x.slug}` }))}
    />
  );
}
