import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionLoading } from "@/components/public/section-shell";
import { getPublishedProjectBySlug, getPublishedProjectSlugs } from "@/features/projects/queries";
import { ProjectArticle } from "@/features/projects/components/project-article";
import { defaultOpenGraph } from "@/lib/site";

/** Valeur de validation exigée par Cache Components quand aucun projet n'est publié (→ 404). */
const PLACEHOLDER_SLUG = "__aucun-projet-publie__";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const projects = await getPublishedProjectSlugs();
  return projects.length > 0
    ? projects.map((project) => ({ slug: project.slug }))
    : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({
  params,
}: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Projet introuvable", robots: { index: false, follow: false } };

  const path = `/projets/${project.slug}`;
  return {
    title: project.title,
    description: project.excerpt,
    alternates: { canonical: path },
    openGraph: {
      ...defaultOpenGraph,
      type: "article",
      title: project.title,
      description: project.excerpt,
      url: path,
      ...(project.cover && {
        images: [{ url: project.cover.url, alt: project.cover.alt || project.title }],
      }),
    },
  };
}

export default function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-section">
          <SectionLoading />
        </div>
      }
    >
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: Pick<PageProps<"/projets/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();
  return <ProjectArticle project={project} />;
}
