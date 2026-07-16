'use client';

import { motion } from 'framer-motion';

interface FloatingAnimationProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  rotation?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function FloatingAnimation({
  children,
  delay = 0,
  duration = 6,
  yOffset = 15,
  rotation = 2,
  className = '',
  style,
}: FloatingAnimationProps) {
  return (
    <motion.div
      className={className}
      style={style}
      animate={{
        y: [0, -yOffset, 0],
        rotate: [0, rotation, -rotation, 0],
      }}
      transition={{
        duration: duration,
        ease: "easeInOut",
        repeat: Infinity,
        delay: delay,
      }}
    >
      {children}
    </motion.div>
  );
}
