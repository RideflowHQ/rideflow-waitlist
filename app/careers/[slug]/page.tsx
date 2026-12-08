import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Badge from "@/components/custom/badge";
import { Button } from "@/components/ui/button";
import {
  assessmentApplyUrl,
  careerMetaBits,
  formatAssessmentWindow,
  formatCareerDate,
  getCareerOpeningBySlug,
  type CareerOpeningDetail,
} from "@/lib/careers";
import { SITE_URL } from "@/lib/content/site";
import { safeJsonLd } from "@/lib/utils";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const opening = await getCareerOpeningBySlug(slug);

  if (!opening) {
    return {
      title: "Role Not Found - Rideflow",
      robots: { index: false, follow: false },
    };
  }

  const title = `${opening.title} - Careers - Rideflow`;
  const description =
    opening.summary?.trim() ||
    `Apply for ${opening.title} at Rideflow. Assessment link arrives by email.`;
  const canonicalPath = `/careers/${encodeURIComponent(opening.slug)}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      siteName: "Rideflow",
      title,
      description,
      url: canonicalPath,
    },
  };
}

function JobDescription({ text }: { text: string }) {
  const blocks = text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="mt-8 space-y-5 text-rideflow-text leading-7">
      {blocks.map((block) => {
        const heading = block.match(/^(#{1,3})\s+(.+)$/);
        if (heading) {
          const level = heading[1].length;
          const content = heading[2];
          if (level === 1) {
            return (
              <h2
                key={`h1-${content}`}
                className="text-2xl font-semibold text-rideflow-ink-hard"
              >
                {content}
              </h2>
            );
          }
          if (level === 2) {
            return (
              <h2
                key={`h2-${content}`}
                className="text-xl font-semibold text-rideflow-ink-hard"
              >
                {content}
              </h2>
            );
          }
          return (
            <h3
              key={`h3-${content}`}
              className="text-lg font-semibold text-rideflow-ink-hard"
            >
              {content}
            </h3>
          );
        }

        return (
          <p key={`p-${block.slice(0, 48)}`} className="whitespace-pre-wrap">
            {block}
          </p>
        );
      })}
    </div>
  );
}

function buildJobSchema(opening: CareerOpeningDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: opening.title,
    description: opening.description || opening.summary || undefined,
    datePosted: opening.postedAt ?? undefined,
    validThrough: opening.closesAt ?? undefined,
    employmentType: opening.employmentType ?? undefined,
    hiringOrganization: {
      "@type": "Organization",
      name: "Rideflow Limited",
      sameAs: SITE_URL,
    },
    jobLocation: opening.location
      ? {
          "@type": "Place",
          address: opening.location,
        }
      : undefined,
    url: `${SITE_URL}/careers/${encodeURIComponent(opening.slug)}`,
  };
}

export default async function CareerOpeningPage({ params }: PageProps) {
  const { slug } = await params;
  const opening = await getCareerOpeningBySlug(slug);
  if (!opening) notFound();

  const meta = careerMetaBits(opening);
  const windowLabel = formatAssessmentWindow(opening.assessment);
  const applyHref = assessmentApplyUrl(opening.id);
  const closes = formatCareerDate(opening.closesAt);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildJobSchema(opening)),
        }}
      />
      <main className="w-full flex flex-col relative">
        <section className="bg-body-gray pt-32 pb-14 md:pt-38 md:pb-20 min-h-screen">
          <div className="container mx-auto px-6 max-w-3xl">
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 text-sm text-rideflow-text-light hover:text-rideflow-blue transition-colors"
            >
              <ArrowLeft className="size-4" />
              All roles
            </Link>

            <div className="mt-8">
              <Badge text="Open role" color="bg-white" />
              <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
                {opening.title}
              </h1>
              {meta.length > 0 ? (
                <p className="mt-3 text-rideflow-text-light">
                  {meta.join(" · ")}
                </p>
              ) : null}
              {windowLabel ? (
                <p className="mt-2 text-rideflow-text">{windowLabel}</p>
              ) : null}
              {closes ? (
                <p className="mt-2 text-sm text-rideflow-text-light">
                  Applications close {closes}
                </p>
              ) : null}
            </div>

            {opening.summary ? (
              <p className="mt-10 text-lg text-rideflow-text leading-8">
                {opening.summary}
              </p>
            ) : null}

            {opening.description?.trim() ? (
              <JobDescription text={opening.description} />
            ) : null}

            <div className="mt-12 rounded-[24px] bg-white p-6 md:p-8">
              <h2 className="text-xl font-semibold text-rideflow-ink-hard">
                Ready to apply?
              </h2>
              <p className="mt-2 text-rideflow-text-light leading-7">
                You&apos;ll continue on our assessment app. After you submit,
                your test link arrives by email.
              </p>
              <Button
                asChild
                className="mt-5 bg-rideflow-blue text-white hover:bg-blue-700"
              >
                <a href={applyHref} target="_blank" rel="noopener noreferrer">
                  Apply →
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
