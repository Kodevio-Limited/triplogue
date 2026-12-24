import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How TripLogue collects, uses, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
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
          <Shield className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Legal
          </span>
        </div>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </div>

      <div className="prose prose-stone max-w-none prose-headings:font-serif">
        <p>
          Welcome to <strong>TripLogue</strong> (operated at{" "}
          <code>https://triplogue.kodevio.com</code>). Your privacy is important
          to us. This Privacy Policy explains what information we collect, how
          we use it, and the choices you have.
        </p>

        <h2>1. Information We Collect</h2>
        <ul>
          <li>
            <strong>Account Information:</strong> When you sign up using Email
            &amp; Password or <strong>Sign in with Google</strong>, we collect
            your name, email address, and profile picture (if provided by
            Google).
          </li>
          <li>
            <strong>User-Generated Content:</strong> Travel stories, photos,
            captions, destination ratings, expense breakdowns, and travel tips
            you choose to save as drafts or submit for publication.
          </li>
          <li>
            <strong>Authentication &amp; Security Data:</strong> Encrypted
            password hashes (for email sign-in), temporary password reset
            tokens, and session cookies required to keep you signed in securely.
          </li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>To create and manage your TripLogue traveler account.</li>
          <li>
            To display your published travel stories and author name on the
            TripLogue public discovery feed after editorial moderation.
          </li>
          <li>
            To send transactional emails such as password reset links when you
            request them.
          </li>
          <li>
            To moderate submitted content and maintain community quality and
            safety.
          </li>
        </ul>

        <h2>3. Third-Party Services</h2>
        <p>
          TripLogue uses trusted infrastructure providers to operate the
          platform:
        </p>
        <ul>
          <li>
            <strong>Google OAuth:</strong> Used solely to authenticate your
            identity when you choose &ldquo;Continue with Google.&rdquo; We only
            request basic profile and email access and never access your private
            Google files or contacts.
          </li>
          <li>
            <strong>Cloudinary:</strong> Used to host and compress images you
            upload for story covers and photo galleries.
          </li>
          <li>
            <strong>MongoDB:</strong> Used to store account profiles and story
            records securely.
          </li>
        </ul>

        <h2>4. Data Sharing &amp; Retention</h2>
        <p>
          We do <strong>not</strong> sell or rent your personal data to third
          parties. Published stories are publicly visible on TripLogue. You may
          edit or delete your stories at any time from your Dashboard.
        </p>

        <h2>5. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy or wish to request
          deletion of your account data, please contact us at{" "}
          <a href="mailto:kodeviolimited@gmail.com">kodeviolimited@gmail.com</a>
          .
        </p>
      </div>
    </div>
  );
}
