import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CareerNotFound() {
  return (
    <main className="w-full flex flex-col relative">
      <section className="bg-body-gray pt-32 pb-20 min-h-[70vh]">
        <div className="container mx-auto px-6 max-w-xl text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
            Role not available
          </h1>
          <p className="mt-4 text-rideflow-text-light leading-7">
            This job is closed or the link is out of date. See what else is
            open.
          </p>
          <Button
            asChild
            className="mt-8 bg-rideflow-blue text-white hover:bg-blue-700"
          >
            <Link href="/careers">Back to Careers →</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
