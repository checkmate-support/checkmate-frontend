"use client";

import { motion } from "framer-motion";
import { User, Bitcoin, Swords, Trophy } from "@/components/icons";

const steps = [
  {
    number: 1,
    icon: User,
    title: "Connect",
    description: "Link your MetaMask or Phantom wallet securely.",
    highlighted: true,
  },
  {
    number: 2,
    icon: Bitcoin,
    title: "Stake",
    description:
      "Select free play to practice or paid matches to compete for real stakes.",
    highlighted: false,
  },
  {
    number: 3,
    icon: Swords,
    title: "Play",
    description:
      "Select free play to practice or paid matches to compete for real stakes.",
    highlighted: false,
  },
  {
    number: 4,
    icon: Trophy,
    title: "Win",
    description:
      "After the match, the winner receives the prize pool automatically.",
    highlighted: false,
  },
];

export function HowToJoin() {
  return (
    <section id="how-to-join" className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8 sm:mb-10"
      >
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white-primary mb-3 sm:mb-4 tracking-tight">
          How to Join the Arena
        </h2>
        <p className="text-sm sm:text-base text-white-80">
          Four Simple steps to start earning from your skills.
        </p>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        {/* Icons Row */}
        <div className="flex items-center justify-between md:justify-center gap-4 sm:gap-8 md:gap-16 lg:gap-24 xl:gap-60 mb-6 sm:mb-8 relative px-4 sm:px-0">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="relative z-10 flex items-center justify-center"
              >
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center ${
                    step.highlighted
                      ? "border-2 border-gold-accent bg-transparent"
                      : "border border-white-60 bg-transparent"
                  } transition-all hover:scale-110`}
                >
                  <Icon
                    className={`w-5 h-5 sm:w-6 sm:h-6 ${
                      step.highlighted
                        ? "text-gold-accent"
                        : "text-white-primary"
                    }`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Connecting Line */}
        <div
          className="h-px mb-6 sm:mb-8 hidden md:block"
          style={{ backgroundColor: "rgba(236, 236, 236, 0.15)" }}
        />

        {/* Step Descriptions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-10 text-center px-2 sm:px-0">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
              className="flex flex-col items-center"
            >
              <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white-primary mb-2 tracking-tight">
                {step.number}. {step.title}
              </h3>
              <p className="text-sm sm:text-base text-white-60 leading-5 sm:leading-6">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
