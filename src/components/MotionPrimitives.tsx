import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import {
  SECTION_VARIANTS,
  STAGGER_GROUP_VARIANTS,
  STAGGER_ITEM_VARIANTS,
} from '../utils/motion';

export const MotionSection: React.FC<HTMLMotionProps<'section'>> = ({
  children,
  ...props
}) => (
  <motion.section variants={SECTION_VARIANTS} {...props}>
    {children}
  </motion.section>
);

export const MotionBlock: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  ...props
}) => (
  <motion.div variants={SECTION_VARIANTS} {...props}>
    {children}
  </motion.div>
);

export const MotionStaggerGroup: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  ...props
}) => (
  <motion.div variants={STAGGER_GROUP_VARIANTS} {...props}>
    {children}
  </motion.div>
);

export const MotionStaggerItem: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  ...props
}) => (
  <motion.div variants={STAGGER_ITEM_VARIANTS} {...props}>
    {children}
  </motion.div>
);
