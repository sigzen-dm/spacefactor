import { notFound } from "next/navigation";
import { Collection } from "@/components/ui/Collection";
import { getLocalities, getLocality, getProjects } from "@/lib/erp";
import { meta, pattern } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getLocalities()).map((l) => ({ locality: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locality: string }> }) {
  const { locality } = await params;
  const l = await getLocality(locality);
  if (!l) return {};
  const { total } = await getProjects({ locality });
  return meta({ ...pattern.locality(l.name, total), path: `/projects-in/${l.slug}` });
}

/** Brief 6.4: H1 "Projects in {Locality}, Ahmedabad", intro, project grid, FAQs and nearby localities. */
export default async function LocalityPage({ params }: { params: Promise<{ locality: string }> }) {
  const { locality } = await params;
  const [l, all, res] = await Promise.all([getLocality(locality), getLocalities(), getProjects({ locality, page_length: 100 })]);
  if (!l) notFound();
  const path = `/projects-in/${l.slug}`;
  return (
    <Collection
      path={path}
      crumbs={[{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: l.name, path }]}
      h1={`Projects in ${l.name}, Ahmedabad`}
      eyebrow="Locality"
      listTitle={`Projects in ${l.name}`}
      lead={l.intro}
      projects={res.items}
      faqs={l.faqs}
      related={l.nearby.map((s) => all.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x).map((x) => ({ label: `Projects in ${x.name}`, href: `/projects-in/${x.slug}` }))}
    />
  );
}
