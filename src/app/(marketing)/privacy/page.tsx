import Link from "next/link";
import { HeartPulse } from "lucide-react";
import type { Metadata } from "next";
import { DonateNavLink, DonateFooterLink } from "@/components/DonateLink";

export const metadata: Metadata = {
  title: "Privacy Policy — HeartLogs",
  description:
    "What HeartLogs collects, how it is used, and how to contact us about your data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg)", color: "var(--text-primary)" }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b" style={{ borderColor: "var(--border)", background: "var(--bg-surface)" }}>
        <Link href="/" className="flex items-center gap-2">
          <HeartPulse size={22} className="text-[var(--accent)]" />
          <span className="font-display text-xl font-bold">HeartLogs</span>
        </Link>
        <div className="flex items-center gap-3">
          <DonateNavLink />
          <Link href="/login" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Sign in
          </Link>
          <Link
            href="/register"
            className="text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            Start free
          </Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 md:px-12 py-12">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
          Privacy Policy
        </h1>
        <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
          Last updated: December 2026
        </p>

        <div className="prose prose-sm max-w-none space-y-6" style={{ color: "var(--text-secondary)" }}>
          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Our promise to you</h2>
            <p className="leading-relaxed">
              Your diary entries are yours. We do not sell any data to anyone, or use your entries for advertising.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>What data we collect</h2>
            <p className="leading-relaxed">
              To provide the service, we collect only what is necessary:
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2 text-sm">
              <li><strong>Account information</strong> — your name, email address, and a hashed password (or Google account identifier if you sign in with Google).</li>
              <li><strong>Diary entries</strong> — the content, title, mood, tags, and timestamps you provide when writing.</li>
              <li><strong>Session data</strong> — cookies and browser storage to keep you logged in and remember your preferences.</li>
              <li><strong>Usage data</strong> — how you use the app, such as pages viewed and features used. We use it only to improve your experience.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>How we protect your data</h2>
            <p className="leading-relaxed">
              Passwords are hashed using bcrypt with a cost factor of 12. All data is stored in a secure MySQL database. Authentication is handled by NextAuth with JWT-based sessions, and you can add a passcode lock on your device.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Data retention & deletion</h2>
            <p className="leading-relaxed">
              Your data is retained for as long as your account is active. You can delete any diary entry at any time. If you wish to delete your entire account and all associated data, please contact us. Deleted entries no longer appear in your diary.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Third-party services</h2>
            <p className="leading-relaxed">
              We use service providers for analytics, only to improve your experience. HeartLogs also offers Google OAuth as an optional sign-in method, and uses Razorpay for Plus payments and donations, and PayPal for donations. If you choose Google sign-in, Google shares your name, email, and profile picture with us solely for account creation. We do not receive or store your Google password. The application is hosted on AWS EC2. These providers operate under their own privacy and security standards.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Contact</h2>
            <p className="leading-relaxed">
              If you have questions about this privacy policy or want to request account deletion, email us at privacy@heartlogs.com.
            </p>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t px-6 py-6 text-center text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
        <div className="flex items-center justify-center gap-4 mb-2">
          <Link href="/" className="hover:underline">Home</Link>
          <Link href="/features" className="hover:underline">Features</Link>
          <Link href="/blog" className="hover:underline">Blog</Link>
          <DonateFooterLink />
          <Link href="/privacy" className="hover:underline">Privacy</Link>
        </div>
        © {new Date().getFullYear()} HeartLogs · Free private online diary
      </footer>
    </div>
  );
}
