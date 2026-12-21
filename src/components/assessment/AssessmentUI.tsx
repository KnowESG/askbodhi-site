"use client";

import { motion } from 'framer-motion';

// Animation variants, shared across steps
export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as const } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] as const } },
};

/** One line of the list shown while the website is being measured. */
export function ScanLine({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.3 }}>
      {text}
    </motion.li>
  );
}
