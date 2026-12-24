import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and guidelines for using the TripLogue platform.",
};

export default function TermsOfServicePage() {
  return (
    <div className="container max-w-3xl space-y-8 py-12">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to TripLogue
        </Link>

        <div className="mt-4 flex items-center gap-2 text-accent">
          <FileText className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Legal
          </span>
        </div>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </div>

      <div className="prose prose-stone max-w-none prose-headings:font-serif">
        <p>
          By accessing or using <strong>TripLogue</strong> (
          <code>https://triplogue.kodevio.com</code>), you agree to be bound by
          these Terms of Service.
        </p>

        <h2>1. Eligibility &amp; Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your
          account credentials and for all activity that occurs under your
          account. Please provide accurate information when registering.
        </p>

        <h2>2. User Content &amp; Moderation</h2>
        <ul>
          <li>
            You retain ownership of the travel stories, photos, and expense
            breakdowns you submit to TripLogue.
          </li>
          <li>
            By submitting a story for publication, you grant TripLogue a
            non-exclusive license to display, format, and share your story on
            the platform.
          </li>
          <li>
            All stories and updates to published stories are subject to
            editorial review by TripLogue moderators before appearing on the
            public feed. Moderators may approve or decline submissions with
            feedback.
          </li>
        </ul>

        <h2>3. Acceptable Use</h2>
        <p>You agree not to upload or publish content that:</p>
        <ul>
          <li>
            Infringes on any third party&apos;s copyright, trademark, or privacy
            rights (only upload photos you own or have permission to share).
          </li>
          <li>
            Contains spam, misleading financial claims, hate speech, harassment,
            or illegal material.
          </li>
          <li>
            Attempts to disrupt, scrape, or bypass security controls on the
            platform.
          </li>
        </ul>

        <h2>4. Disclaimer</h2>
        <p>
          Travel expenses, ratings, and local tips shared on TripLogue reflect
          individual traveler experiences and may change over time. TripLogue
          does not guarantee the accuracy of user-submitted prices or travel
          conditions.
        </p>

        <h2>5. Changes &amp; Contact</h2>
        <p>
          We may update these Terms from time to time. For questions regarding
          these Terms of Service, contact us at{" "}
          <a href="mailto:kodeviolimited@gmail.com">kodeviolimited@gmail.com</a>
          .
        </p>
      </div>
    </div>
  );
}
