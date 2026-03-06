import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Skill-Based Competition Policy',
  description: 'Skill-Based Competition Policy for Checkmate Arena - Understand the nature of our skill-based competitions and fair play rules.',
};

export default function CompetitionPolicyPage() {
  return (
    <div className="min-h-screen bg-black-primary text-white-primary">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link
          href="/"
          className="inline-flex items-center text-white-60 hover:text-white-primary mb-8 transition-colors"
        >
          ← Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-4">Skill-Based Competition Policy</h1>
        <p className="text-white-60 mb-8">Last Updated: March 2026</p>

        <div className="prose prose-invert max-w-none space-y-6 text-white-80 leading-relaxed">
          <p>
            Checkmate Arena ("Company", "we", "our", or "us") operates a competitive online platform located at checkmate-arena.com (the "Platform"). This policy explains the nature of competitions hosted on the Platform and the rules governing participation.
          </p>
          <p>
            By participating in matches on Checkmate Arena, users acknowledge and agree to the terms described in this policy.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">1. Skill-Based Competition</h2>
          <p>All matches hosted on Checkmate Arena are skill-based competitions.</p>
          <p>Matches consist of chess games between users, where the outcome is determined solely by the skill and decision-making ability of the participating players.</p>
          <p>Chess is widely recognized as a game of skill and not a game of chance. The Platform does not introduce randomness or chance-based mechanics that influence match outcomes.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">2. Entry Fees and Prize Pools</h2>
          <p>Certain matches on the Platform may require users to pay an entry fee in order to participate.</p>
          <p>Entry fees may contribute to a prize pool, which is awarded to the winning participant according to the rules of the match.</p>
          <p>Checkmate Arena may retain a platform service fee for facilitating matches between users.</p>
          <p>Entry fees represent the cost of participating in a competitive skill-based match and are not wagers, bets, or gambling stakes.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">3. No Gambling Services</h2>
          <p>Checkmate Arena does not operate as a gambling service.</p>
          <p>The Platform does not offer:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Casino-style games</li>
            <li>Games of chance</li>
            <li>Randomized betting systems</li>
            <li>Lotteries or sweepstakes</li>
            <li>Sports betting</li>
          </ul>
          <p>Users participate solely in skill-based competitions where outcomes are determined by player performance in chess.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">4. Platform Role</h2>
          <p>Checkmate Arena functions solely as a technology platform that facilitates matches between independent users.</p>
          <p>The Platform:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Does not participate in matches</li>
            <li>Does not act as a bookmaker or betting operator</li>
            <li>Does not guarantee winnings</li>
          </ul>
          <p>Checkmate Arena provides the infrastructure that allows players to compete against one another in skill-based contests.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">5. Fair Play and Competitive Integrity</h2>
          <p>To maintain a fair competitive environment, users are strictly prohibited from:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Using chess engines or external assistance during matches</li>
            <li>Using bots or automated gameplay software</li>
            <li>Colluding with other users</li>
            <li>Attempting to manipulate match outcomes</li>
            <li>Exploiting platform bugs or vulnerabilities</li>
          </ul>
          <p>Checkmate Arena reserves the right to monitor, review, and investigate matches for suspected violations.</p>
          <p>If violations are detected, the platform may take actions including:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Match forfeiture</li>
            <li>Cancellation of results</li>
            <li>Removal of winnings</li>
            <li>Account suspension or permanent ban</li>
          </ul>
          <p>Decisions regarding fair play enforcement are final and at the sole discretion of Checkmate Arena.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">6. Finality of Match Results</h2>
          <p>All match outcomes on Checkmate Arena are considered final once the game concludes and the result is recorded by the Platform.</p>
          <p>By participating in matches, users acknowledge and agree that:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Match results determined by the Platform are final</li>
            <li>Entry fees are non-refundable once a match begins</li>
            <li>Losses resulting from gameplay decisions, internet connectivity issues, device performance, or user error are the responsibility of the user</li>
          </ul>
          <p>Checkmate Arena reserves the right to review matches in cases of suspected cheating or technical malfunction and may void or adjust match outcomes at its sole discretion.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">7. Cryptocurrency Transactions</h2>
          <p>The Platform may facilitate entry fees and prize payouts through cryptocurrency transactions.</p>
          <p>Users acknowledge that:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Cryptocurrency transactions occur directly on the blockchain</li>
            <li>Blockchain transactions are public and irreversible</li>
            <li>Checkmate Arena cannot reverse, cancel, or refund confirmed blockchain transactions</li>
          </ul>
          <p>Users are responsible for ensuring that wallet addresses and transactions are submitted correctly.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">8. Geographic Restrictions</h2>
          <p>Skill-based competitions involving entry fees may be restricted in certain jurisdictions.</p>
          <p>Users are responsible for ensuring that participation on Checkmate Arena complies with the laws and regulations of their jurisdiction.</p>
          <p>Checkmate Arena reserves the right to restrict or block access to the Platform in any region where participation may not be permitted.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">9. Risk Acknowledgment</h2>
          <p>Participation in competitive matches involving entry fees carries financial risk.</p>
          <p>By participating in matches, users acknowledge that:</p>
          <ul className="ml-6 space-y-2 list-disc">
            <li>Entry fees may be lost if a match is lost</li>
            <li>Winnings are not guaranteed</li>
            <li>Outcomes depend entirely on player skill and performance</li>
          </ul>
          <p>Users participate voluntarily and accept the risks associated with competitive gameplay.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">10. Acceptance of Policy</h2>
          <p>By accessing or using Checkmate Arena and participating in matches, users acknowledge that the Platform operates solely as a skill-based competitive environment and agree to comply with this policy.</p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-white-primary">11. Contact Information</h2>
          <p>If you have any questions about this policy, you may contact us at:</p>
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
