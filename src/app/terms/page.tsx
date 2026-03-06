import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for Checkmate Arena - Read our terms and conditions for using the platform.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black-primary text-white-primary">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link
          href="/"
          className="inline-flex items-center text-white-60 hover:text-white-primary mb-8 transition-colors"
        >
          ← Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
        <p className="text-white-60 mb-8">Last Updated: March 2026</p>

        <div className="prose prose-invert max-w-none space-y-6 text-white-80 leading-relaxed">
          <p>
            Welcome to Checkmate Arena ("Company", "we", "our", or "us"). These Terms of Service ("Terms") govern your access to and use of the website checkmate-arena.com and any services provided through the platform (the "Service").
          </p>
          <p>
            By accessing or using Checkmate Arena, you agree to be bound by these Terms.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">1. Eligibility</h2>
          <p>To use Checkmate Arena, you must:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Be at least 18 years old (or the legal age of majority in your jurisdiction)</li>
            <li>Have the legal capacity to enter into a binding agreement</li>
            <li>Not reside in a jurisdiction where skill-based competitions involving entry fees are prohibited</li>
          </ul>
          <p>By using this platform, you represent and warrant that you meet these requirements.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">2. Nature of the Platform</h2>
          <p>
            Checkmate Arena is a skill-based competitive platform where users may compete against other players in chess matches.
          </p>
          <p>
            Checkmate Arena does not guarantee winnings and does not provide gambling services. All outcomes are determined solely by player skill.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">3. Account Registration</h2>
          <p>To participate in matches, you may be required to create an account.</p>
          <p>You agree to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Provide accurate information</li>
            <li>Maintain the security of your account</li>
            <li>Be responsible for all activity under your account</li>
          </ul>
          <p>Checkmate Arena reserves the right to suspend or terminate accounts that violate these Terms.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">4. Entry Fees and Prize Distribution</h2>
          <p>Some matches may require an entry fee to participate.</p>
          <p>By entering a paid match:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>You agree to pay the stated entry fee</li>
            <li>The winner will receive the prize amount displayed before the match begins</li>
            <li>Checkmate Arena may retain a service fee or platform fee</li>
          </ul>
          <p>All fees are clearly displayed prior to participation.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">5. Prohibited Conduct</h2>
          <p>Users agree not to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Use chess engines, bots, or automated software during matches</li>
            <li>Exploit bugs or vulnerabilities</li>
            <li>Collude with other players</li>
            <li>Attempt to manipulate match outcomes</li>
            <li>Harass or abuse other users</li>
          </ul>
          <p>Violation of these rules may result in:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Match forfeiture</li>
            <li>Account suspension</li>
            <li>Permanent ban</li>
            <li>Loss of funds associated with fraudulent activity</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">6. Fair Play Enforcement</h2>
          <p>Checkmate Arena reserves the right to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Monitor games for cheating or unfair play</li>
            <li>Review matches</li>
            <li>Void matches suspected of violating fair play rules</li>
          </ul>
          <p>Our decisions regarding fair play enforcement are final.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">7. Payments and Withdrawals</h2>
          <p>Users may deposit funds and withdraw winnings according to the procedures available on the platform.</p>
          <p>Checkmate Arena may require identity verification before processing withdrawals.</p>
          <p>We are not responsible for delays caused by:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Payment processors</li>
            <li>Blockchain network congestion</li>
            <li>Banking systems</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">8. Risk Disclaimer</h2>
          <p>Participation in competitive matches involves financial risk.</p>
          <p>Users acknowledge that:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>They may lose entry fees</li>
            <li>Winnings are not guaranteed</li>
            <li>Performance depends solely on skill</li>
          </ul>
          <p>By participating, users accept these risks.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">9. Geographic Restrictions</h2>
          <p>Some jurisdictions restrict or prohibit skill-based competitions with entry fees.</p>
          <p>Users are responsible for ensuring their participation complies with local laws.</p>
          <p>Checkmate Arena may restrict access in certain locations.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">10. Account Suspension or Termination</h2>
          <p>We reserve the right to suspend or terminate accounts for:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Violations of these Terms</li>
            <li>Fraudulent activity</li>
            <li>Cheating or manipulation</li>
            <li>Any activity that harms the platform or other users</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">11. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, Checkmate Arena shall not be liable for:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Loss of profits</li>
            <li>Loss of funds due to user error</li>
            <li>Service interruptions</li>
            <li>Technical failures</li>
          </ul>
          <p>The service is provided "as is" without warranties of any kind.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">12. Changes to These Terms</h2>
          <p>We may update these Terms from time to time.</p>
          <p>Continued use of the platform after changes are posted constitutes acceptance of the updated Terms.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">13. Contact Information</h2>
          <p>If you have any questions about these Terms, you may contact us at:</p>
          <p className="font-semibold">support@checkmate-arena.com</p>
        </div>

        <div className="mt-12 pt-8 border-t border-white-10">
          <Link
            href="/"
            className="inline-flex items-center text-brand-purple hover:text-brand-purple-light transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
