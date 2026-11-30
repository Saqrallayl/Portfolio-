import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { toProgressPercent } from '../utils/motion';

interface ReadingProgressBarProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

export const ReadingProgressBar: React.FC<ReadingProgressBarProps> = ({ targetRef }) => {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  const [percent, setPercent] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setPercent(toProgressPercent(latest));
  });

  const bar = (
    <div
      role="progressbar"
      aria-label="Case study reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-testid="reading-progress-track"
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-[#11110F]/10 dark:bg-[#F4F1EA]/12 pointer-events-none"
    >
      <motion.div
        data-testid="reading-progress-bar"
        className="h-full w-full origin-left bg-[#B85C38]"
        style={{ scaleX }}
      />
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(bar, document.body);
};
