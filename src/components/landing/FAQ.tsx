'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: 'How do I connect my crypto wallet?',
    answer:
      'Simply click the "Connect Wallet" button on the platform. We support major wallets including MetaMask, WalletConnect, and Coinbase Wallet. The connection process is secure and takes just a few seconds.',
  },
  {
    question: 'What cryptocurrencies can I use?',
    answer:
      'Entry fees and prizes are paid in USDC. You also need ETH in your wallet to pay for blockchain gas fees (approximately $0.01-$0.10 per transaction). On our testnet, you can get free ETH from faucets.',
  },
  {
    question: 'What are gas fees and why do I need ETH?',
    answer:
      'Gas fees are small transaction costs required by the blockchain network to process your deposits and withdrawals. Even though you pay entry fees in USDC, you need ETH to cover these gas fees. Think of it like paying for shipping - the product costs USDC, but shipping (gas) costs ETH. For Base Sepolia testnet, you can get free ETH from https://www.alchemy.com/faucets/base-sepolia',
  },
  {
    question: 'How are games kept fair?',
    answer:
      'All games use server-authoritative logic, meaning every move is validated on our secure servers. This prevents cheating and ensures complete fairness. We also implement anti-cheat mechanisms and regular audits.',
  },
  {
    question: 'What are the entry fees?',
    answer:
      'Entry fees are $3, $15, or $30 per game. You are matched with opponents who have selected the same entry fee, ensuring fair competition. The winner takes the prize pool minus a small platform fee.',
  },
  {
    question: 'How do withdrawals work?',
    answer:
      'Withdrawals are instant and go directly to your connected crypto wallet. There are no minimum withdrawal amounts, and you maintain full control of your funds at all times.',
  },
  {
    question: 'Can I play for free?',
    answer:
      'Yes! We offer free-play modes where you can practice against other players or our AI opponent without risking any funds. This is perfect for improving your skills before playing for real prizes.',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

interface FAQItemProps {
  question: string;
  answer: string;
  index: number;
}

function FAQItem({ question, answer, index }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      variants={item}
      className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/30 backdrop-blur-sm hover:border-purple-500/30 transition-colors duration-300"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 group"
      >
        <span className="text-white font-medium text-lg flex-1">
          {question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 group-hover:from-purple-500/30 group-hover:to-blue-500/30 transition-colors"
        >
          <svg
            className="w-4 h-4 text-purple-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: 'auto',
              opacity: 1,
              transition: {
                height: { duration: 0.3, ease: 'easeOut' },
                opacity: { duration: 0.3, delay: 0.1 },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: { duration: 0.3, ease: 'easeIn' },
                opacity: { duration: 0.2 },
              },
            }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 pt-2">
              <p className="text-gray-400 leading-relaxed">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  return (
    <section className="relative py-20 px-6 bg-black overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950 to-black"></div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-100px' }}
        className="relative z-10 max-w-4xl mx-auto"
      >
        <motion.div variants={item} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-400 text-lg">
            Everything you need to know about Checkmate Arena
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              index={index}
            />
          ))}
        </div>

        <motion.div
          variants={item}
          className="mt-12 text-center"
        >
          <p className="text-gray-400 mb-4">Still have questions?</p>
          <a
            href="mailto:support@checkmatearena.com"
            className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors font-medium"
          >
            Contact our support team
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
