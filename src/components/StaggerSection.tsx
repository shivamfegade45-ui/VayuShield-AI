/** @module components/StaggerSection — Motion-reduced staggered section entrance animation wrapper. */
import { ReactNode, useEffect, useRef } from 'react';
import { motion, useAnimation, useReducedMotion } from 'motion/react';

interface StaggerSectionProps {
  children: ReactNode;
  index: number;
  triggerKey: string;
  className?: string;
}

/**
 * Accessible staggered entrance animation wrapper respecting `prefers-reduced-motion`.
 */
export function StaggerSection({
  children,
  index,
  triggerKey,
  className = '',
}: StaggerSectionProps) {
  const controls = useAnimation();
  const shouldReduceMotion = useReducedMotion();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (shouldReduceMotion) {
      controls.set({ opacity: 1, y: 0 });
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      controls.set({ opacity: 0, y: 8 });
      void controls.start({
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.32,
          delay: Math.min(index * 0.045, 0.24),
          ease: [0.22, 1, 0.36, 1],
        },
      });
      return;
    }

    controls.set({ opacity: 0.35, y: 8 });
    void controls.start({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.2),
        ease: [0.22, 1, 0.36, 1],
      },
    });
  }, [triggerKey, index, controls, shouldReduceMotion]);

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
      animate={controls}
      className={className}
    >
      {children}
    </motion.div>
  );
}
