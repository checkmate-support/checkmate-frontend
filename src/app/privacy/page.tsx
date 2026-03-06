import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Checkmate Arena - Learn how we collect, use, and protect your information.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black-primary text-white-primary">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link
          href="/"
          className="inline-flex items-center text-white-60 hover:text-white-primary mb-8 transition-colors"
        >
          ← Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-white-60 mb-8">Last Updated: March 2026</p>

        <div className="prose prose-invert max-w-none space-y-6 text-white-80 leading-relaxed">
          <p>
            Checkmate ("Company", "we", "our", or "us") operates the website checkmate-arena.com (the "Platform"). This Privacy Policy explains how we collect, use, and protect information when users access or use the Platform.
          </p>
          <p>
            By using the Platform, you agree to the collection and use of information in accordance with this Privacy Policy.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">1. Information We Collect</h2>
          <p>We may collect certain information necessary to operate and maintain the Platform.</p>

          <h3 className="text-xl font-semibold mt-6 mb-3 text-white-primary">Account Information</h3>
          <p>When users create an account, we may collect:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Username</li>
            <li>Email address</li>
            <li>Account credentials</li>
          </ul>
          <p>Users are responsible for ensuring the accuracy of the information they provide.</p>

          <h3 className="text-xl font-semibold mt-6 mb-3 text-white-primary">Wallet Information</h3>
          <p>If users participate in matches involving cryptocurrency, they may connect a cryptocurrency wallet to the Platform.</p>
          <p>In such cases, we may collect or record:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Public wallet addresses</li>
            <li>Blockchain transaction IDs</li>
            <li>Entry fee payments</li>
            <li>Prize payout transactions</li>
          </ul>
          <p>Checkmate Arena does not store private keys and does not have access to users' crypto wallets.</p>
          <p>All blockchain transactions occur directly on the blockchain network and are irreversible.</p>

          <h3 className="text-xl font-semibold mt-6 mb-3 text-white-primary">Usage Information</h3>
          <p>We may automatically collect certain information when users interact with the Platform, including:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>IP address</li>
            <li>Device information</li>
            <li>Browser type</li>
            <li>Pages visited</li>
            <li>Gameplay activity</li>
            <li>Match history</li>
          </ul>
          <p>This information is used to maintain the functionality, performance, and security of the Platform.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">2. How We Use Information</h2>
          <p>Information collected may be used to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Provide and operate the Platform</li>
            <li>Create and manage user accounts</li>
            <li>Facilitate competitive matches between players</li>
            <li>Process entry fees and prize payouts</li>
            <li>Detect cheating, fraud, or abuse</li>
            <li>Improve platform functionality and user experience</li>
            <li>Communicate with users regarding account activity or platform updates</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">3. Cookies and Tracking Technologies</h2>
          <p>Checkmate Arena may use cookies or similar technologies to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Maintain user sessions</li>
            <li>Improve website performance</li>
            <li>Analyze how the Platform is used</li>
          </ul>
          <p>Users may disable cookies through their browser settings, although some features of the Platform may not function properly if cookies are disabled.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">4. Sharing of Information</h2>
          <p>Checkmate Arena does not sell or rent user personal information.</p>
          <p>Information may be shared only when necessary:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>With service providers or infrastructure providers required to operate the Platform</li>
            <li>To comply with legal obligations or lawful government requests</li>
            <li>To protect the rights, security, and integrity of the Platform or its users</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">5. Data Security</h2>
          <p>We implement reasonable technical and administrative safeguards designed to protect user information.</p>
          <p>However, no internet-based service can guarantee absolute security.</p>
          <p>Users are responsible for protecting their account credentials and wallet security.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">6. Data Retention</h2>
          <p>We retain information only for as long as reasonably necessary to:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Operate the Platform</li>
            <li>Maintain user accounts</li>
            <li>Prevent fraud or abuse</li>
            <li>Comply with legal obligations</li>
          </ul>
          <p>We reserve the right to retain limited information where necessary to protect the Platform or enforce our policies.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">7. Children's Privacy</h2>
          <p>Checkmate Arena does not knowingly collect personal information from children under the age of 13.</p>
          <p>If we become aware that a user under 13 has created an account, we may remove the account and associated information.</p>
          <p>Users under 18 may not participate in paid matches, deposit funds, or withdraw winnings.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">8. Third-Party Services</h2>
          <p>The Platform may rely on third-party services including:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Blockchain networks</li>
            <li>Hosting providers</li>
            <li>Infrastructure or analytics providers</li>
          </ul>
          <p>These services may collect information as governed by their own privacy policies. Checkmate Arena does not control the data practices of third-party services.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">9. Platform Analytics</h2>
          <p>We may analyze aggregated usage data to improve the functionality, security, and performance of the Platform.</p>
          <p>This data does not identify individual users.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">10. Changes to This Privacy Policy</h2>
          <p>We may update this Privacy Policy at any time.</p>
          <p>When updates occur, the revised policy will be posted on this page with the updated date.</p>
          <p>Continued use of the Platform after changes are posted constitutes acceptance of the updated policy.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">11. Contact Information</h2>
          <p>If you have questions regarding this Privacy Policy, you may contact us at:</p>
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
