import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './PlantAILogo.css';

/**
 * Custom Original PlantAI SVG Logo & Brand Mark.
 * Combines a forest-emerald botanical leaf, internal AI neural-network nodes,
 * and a precision disease-scanning reticle with subtle reduced-motion-safe animation.
 */
export default function PlantAILogo({
  variant = 'horizontal', // 'horizontal' | 'icon'
  size = 'md', // 'sm' | 'md' | 'lg'
  tone = 'light', // 'light' (on white surface) | 'on-dark' (on dark green/hero)
  subtitle = '',
  showBadge = false,
  badgeText = '',
  animated = true,
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const shouldAnimate = animated && !prefersReduced;

  const dims = size === 'sm' ? 34 : size === 'lg' ? 48 : 40;

  return (
    <span className={`plantai-logo-wrap size-${size} tone-${tone}`}>
      <motion.span
        className="plantai-logo-svg-box"
        style={{ width: `${dims}px`, height: `${dims}px` }}
        animate={
          shouldAnimate
            ? { rotate: [0, -1.6, 1.4, 0] }
            : undefined
        }
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          width={dims}
          height={dims}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`bg-${uid}`}
              x1="6"
              y1="4"
              x2="58"
              y2="60"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#033B27" />
              <stop offset="55%" stopColor="#064E32" />
              <stop offset="100%" stopColor="#078A50" />
            </linearGradient>
            <linearGradient
              id={`leaf-${uid}`}
              x1="18"
              y1="14"
              x2="48"
              y2="49"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#078A50" />
            </linearGradient>
          </defs>

          {/* Rounded Deep Forest Badge Base */}
          <rect width="64" height="64" rx="16" fill={`url(#bg-${uid})`} />

          {/* Precision Scanning Viewfinder Reticle */}
          <path
            d="M11 20V14C11 12.34 12.34 11 14 11H20M44 11H50C51.66 11 53 12.34 53 14V20M53 44V50C53 51.66 51.66 53 50 53H44M20 53H14C12.34 53 11 51.66 11 50V44"
            stroke="#A3E635"
            strokeWidth="2.3"
            strokeLinecap="round"
            opacity="0.92"
          />

          {/* Botanical Plant Leaf */}
          <path
            d="M47 15C30 14 18 24 18 39C18 44 20 47.5 23 49C39 48.5 49 36.5 47 15Z"
            fill={`url(#leaf-${uid})`}
            stroke="#E9F8EE"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* AI Neural-Network Circuit Inside Leaf */}
          <path
            d="M21 47C27 38 34 29 43 21"
            stroke="#E9F8EE"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M27 39L23 31M32 33L39 36M36 27L31 22"
            stroke="#A3E635"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="43" cy="21" r="2.3" fill="#A3E635" />
          <circle cx="32" cy="33" r="2.4" fill="#E9F8EE" />
          <circle cx="23" cy="31" r="2.0" fill="#A3E635" />
          <circle cx="39" cy="36" r="2.0" fill="#A3E635" />
          <circle cx="31" cy="22" r="1.9" fill="#A3E635" />

          {/* Small Disease-Scanning Indicator Beam */}
          {shouldAnimate ? (
            <motion.line
              x1="15"
              x2="49"
              stroke="#A3E635"
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={{ y1: 22, y2: 22, opacity: 0.4 }}
              animate={{ y1: [20, 44, 20], y2: [20, 44, 20], opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          ) : (
            <line
              x1="15"
              y1="32"
              x2="49"
              y2="32"
              stroke="#A3E635"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.85"
            />
          )}
        </svg>
      </motion.span>

      {variant === 'horizontal' && (
        <span className="plantai-wordmark-col">
          <span className="plantai-wordmark-row">
            <span className="plantai-wordmark-text">
              Plant<span className="plantai-wordmark-ai">AI</span>
            </span>
            {showBadge && <span className="plantai-brand-chip">{badgeText}</span>}
          </span>
          {subtitle && <span className="plantai-wordmark-sub">{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
