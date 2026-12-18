import React, { useEffect, useState } from 'react';
import { motion, animate, useReducedMotion } from 'framer-motion';

/**
 * Smooth page transition container wrapping route views.
 */
export function PageTransition({ children, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Stagger container for metric cards and grids.
 */
export function StaggerGrid({ children, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReduced ? 0 : 0.05,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Individual staggered item.
 */
export function StaggerItem({ children, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: prefersReduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth count-up numeric display preserving exact precision.
 */
export function AnimatedCounter({ value = 0, decimals = 0, suffix = '' }) {
  const prefersReduced = useReducedMotion();
  const numericTarget = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayVal, setDisplayVal] = useState(numericTarget);

  useEffect(() => {
    if (prefersReduced) {
      return undefined;
    }
    const controls = animate(0, numericTarget, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayVal(latest),
    });
    return () => controls.stop();
  }, [numericTarget, prefersReduced]);

  const rendered = prefersReduced ? numericTarget : displayVal;
  return (
    <>
      {rendered.toFixed(decimals)}
      {suffix}
    </>
  );
}

/**
 * Animated horizontal progress bar.
 */
export function AnimatedProgressBar({
  percentage = 0,
  className = '',
  barClassName = '',
  height = 8,
}) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));

  return (
    <div
      className={`motion-progress-track ${className}`}
      style={{ height: `${height}px` }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={`motion-progress-fill ${barClassName}`}
        initial={prefersReduced ? { width: `${clamped}%` } : { width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: prefersReduced ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/**
 * Subtle floating botanical glow orbs for agricultural hero panels.
 */
export function FloatingBotanicalBg() {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div className="floating-botanical-layer" aria-hidden="true">
      <motion.span
        className="botanical-orb orb-1"
        animate={{ y: [0, -10, 0], x: [0, 6, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="botanical-orb orb-2"
        animate={{ y: [0, 12, 0], x: [0, -8, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/**
 * Loading skeleton placeholders for cards and tables.
 */
export function SkeletonBlock({ rows = 3, height = 56 }) {
  return (
    <div className="plant-skeleton-stack" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="plant-skeleton-line"
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}

/**
 * Scroll-triggered section entrance respecting reduced motion.
 */
export function ScrollRevealSection({ children, className = '', id }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <section id={id} className={className}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}
