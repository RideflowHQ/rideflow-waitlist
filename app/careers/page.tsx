import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Badge from "@/components/custom/badge";
import { Button } from "@/components/ui/button";
import {
  assessmentApplyUrl,
  careerMetaBits,
  formatAssessmentWindow,
  formatCareerDate,
  getCareerOpenings,
} from "@/lib/careers";
import { SITE_URL } from "@/lib/content/site";
import { safeJsonLd } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Careers - Rideflow",
  description:
    "Open roles at Rideflow. Join the team building logistics operations tools for Nigerian delivery businesses.",
  alternates: { canonical: "/careers" },
};

export default async function CareersPage() {
  const openings = await getCareerOpenings();

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Careers at Rideflow",
    description:
      "Open roles at Rideflow Limited across product, operations, and growth.",
    url: `${SITE_URL}/careers`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }}
      />
      <main className="w-full flex flex-col relative">
        <section className="py-12 md:py-18 min-h-screen relative bg-body-gray">
          <Image
            src="/home/blog-curve-right.svg"
            alt=""
            height={250}
            width={250}
            className="absolute top-0 right-0 -z-5 hidden md:block"
          />
          <Image
            src="/home/blog-curve-left.svg"
            alt=""
            height={250}
            width={250}
            className="absolute top-0 left-0 -z-5 hidden md:block"
          />
          <div className="container mx-auto px-6 pt-28 md:pt-32">
            <div className="max-w-3xl">
              <Badge text="Careers" color="bg-white" />
              <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-semibold text-foreground tracking-tight">
                Build logistics that works.
              </h1>
              <p className="text-base md:text-lg text-rideflow-text mt-4 leading-7">
                Open roles at Rideflow. Apply here, take the assessment on our
                hiring app, and hear from us by email.
              </p>
            </div>

            {openings.length === 0 ? (
              <div className="mt-12 max-w-2xl rounded-[24px] bg-white p-8 md:p-10">
                <h2 className="text-xl font-semibold text-rideflow-ink-hard">
                  No open roles right now
                </h2>
                <p className="mt-2 text-rideflow-text-light leading-7">
                  We&apos;re not hiring for public roles at the moment. Check
                  back soon, or reach out if you want to stay in touch.
                </p>
                <Button
                  asChild
                  className="mt-6 bg-rideflow-blue text-white hover:bg-blue-700"
                >
                  <Link href="/contact">Contact us →</Link>
                </Button>
              </div>
            ) : (
              <ul className="mt-12 flex flex-col gap-4 max-w-3xl">
                {openings.map((opening) => {
                  const meta = careerMetaBits(opening);
                  const windowLabel = formatAssessmentWindow(opening.assessment);
                  const applyHref = assessmentApplyUrl(opening.id);
                  const posted = formatCareerDate(opening.postedAt);

                  return (
                    <li
                      key={opening.id}
                      className="rounded-[24px] bg-white p-6 md:p-8"
                    >
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <Link
                            href={`/careers/${encodeURIComponent(opening.slug)}`}
                            className="text-xl md:text-2xl font-semibold text-rideflow-ink-hard hover:text-rideflow-blue transition-colors"
                          >
                            {opening.title}
                          </Link>
                          {meta.length > 0 ? (
                            <p className="mt-2 text-sm text-rideflow-text-light">
                              {meta.join(" · ")}
                            </p>
                          ) : null}
                          {windowLabel ? (
                            <p className="mt-2 text-sm text-rideflow-text">
                              {windowLabel}
                            </p>
                          ) : null}
                          {opening.summary ? (
                            <p className="mt-3 text-rideflow-text leading-7">
                              {opening.summary}
                            </p>
                          ) : null}
                          {posted ? (
                            <p className="mt-3 text-xs text-rideflow-text-light">
                              Posted {posted}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                          <Button
                            asChild
                            className="bg-rideflow-blue text-white hover:bg-blue-700"
                          >
                            <a
                              href={applyHref}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Apply →
                            </a>
                          </Button>
                          <Link
                            href={`/careers/${encodeURIComponent(opening.slug)}`}
                            className="text-sm text-rideflow-blue hover:underline"
                          >
                            View role
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
