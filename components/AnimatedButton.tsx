'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

interface AnimatedButtonProps {
  text: string;
  icon?: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  href?: string;
  target?: string;
  className?: string;
  delayMs?: number;
  /** On click, the button expands to fill the screen ("entering a room") before opening the link. See docs/enter-transition.md. */
  enter?: boolean;
  /** Colour the enter overlay grows into. Defaults to brand yellow. */
  enterColor?: string;
  /** Label colour on the enter overlay. Defaults to black. */
  enterTextColor?: string;
  /** Shows the PgBee icon before the label, in the button's text colour. With `enter`, the overlay shows it above the label too. */
  logo?: boolean;
}

const LogoIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 bg-current ${className}`}
    style={{
      aspectRatio: '238 / 225',
      WebkitMask: "url('/logo-icon.svg') center / contain no-repeat",
      mask: "url('/logo-icon.svg') center / contain no-repeat",
      ...style,
    }}
  />
);

// The overlay label is laid out at this size and scaled down to match the button at the start.
const FINAL_FONT_PX = 28;

const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  text,
  icon,
  onClick,
  href,
  target,
  className = '',
  delayMs = 600,
  enter = false,
  enterColor = '#ffe536',
  enterTextColor = '#000',
  logo = false,
}) => {
  const [clicked, setClicked] = useState(false);
  const [door, setDoor] = useState<{
    inset: [number, number, number, number]; // top, right, bottom, left of the button in the viewport
    radius: number;
    dx: number; // button centre relative to screen centre
    dy: number;
    fontPx: number;
    bg: string;
    color: string;
  } | null>(null);
  const [reduced, setReduced] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);

  const EXPAND_MS = 750;
  const HOLD_MS = 150;
  const EXPAND_EASE = [0.55, 0, 0.1, 1] as const;

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const reset = () => {
    clearTimers();
    setDoor(null);
    setClicked(false);
  };

  useEffect(() => {
    // Restore a clean state when returning via back/forward (bfcache).
    const onShow = (ev: PageTransitionEvent) => {
      if (ev.persisted) reset();
    };
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('pageshow', onShow);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = () => {
    if (!href) return;
    if (target === '_blank') {
      window.open(href, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = href;
    }
  };

  const handleEnter = (e: React.MouseEvent) => {
    const el = btnRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(prefersReduced);
    if (el) {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const cw = document.documentElement.clientWidth;
      const ch = window.innerHeight;
      setDoor({
        inset: [r.top, cw - r.right, ch - r.bottom, r.left],
        radius: Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2),
        dx: r.left + r.width / 2 - cw / 2,
        dy: r.top + r.height / 2 - ch / 2,
        fontPx: parseFloat(cs.fontSize) || 16,
        bg: cs.backgroundColor,
        color: cs.color,
      });
    }
    setClicked(true);
    if (onClick) onClick(e);

    const navAt = prefersReduced ? 150 : EXPAND_MS + HOLD_MS;
    timers.current.push(
      window.setTimeout(() => {
        go();
        if (target === '_blank') {
          // New tab opened: let the user see this page again after a short beat.
          timers.current.push(window.setTimeout(reset, 400));
        }
        // Same-tab navigation keeps the overlay up until the page unloads.
      }, navAt)
    );
  };

  const handleClick = (e: React.MouseEvent) => {
    if (clicked) return;
    e.preventDefault();

    if (enter) {
      handleEnter(e);
      return;
    }

    setClicked(true);

    if (onClick) {
      onClick(e);
    }

    setTimeout(() => {
      go();
      setClicked(false);
    }, delayMs);
  };

  // Default premium sliding check icon if no icon is passed
  const defaultIcon = icon || (
    <svg
      className="h-6 w-6 text-black"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 12.75l6 6 9-13.5"
      />
    </svg>
  );

  return (
    <>
      <motion.button
        ref={btnRef}
        onClick={handleClick}
        className={`relative flex min-h-11 max-w-full cursor-pointer touch-manipulation items-center justify-center overflow-hidden text-center whitespace-nowrap ${className}`}
        whileTap={enter ? { scale: 0.97 } : { opacity: 0.82 }}
        aria-busy={clicked || undefined}
      >
        {/* Keep the label in normal flow so the button never changes size. */}
        <motion.span
          className="flex h-full w-full min-w-0 items-center justify-center gap-2 transition-opacity duration-200"
          animate={{ opacity: clicked && !enter ? 0 : 1 }}
        >
          {/* {logo && <LogoIcon className="h-[1.2em]" />} */}
          {text}
        </motion.span>
        <motion.span
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={{ opacity: clicked && !enter ? 1 : 0, scale: clicked ? 1 : 0.8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {defaultIcon}
        </motion.span>
      </motion.button>
      {enter &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {door && (
              <motion.div
                key="door"
                aria-hidden="true"
                className="pointer-events-auto fixed inset-0 z-[1400] flex items-center justify-center will-change-[clip-path]"
                initial={{
                  clipPath: `inset(${door.inset.map((n) => `${n}px`).join(' ')} round ${door.radius}px)`,
                  backgroundColor: door.bg,
                }}
                animate={{
                  clipPath: 'inset(0px 0px 0px 0px round 0px)',
                  backgroundColor: enterColor,
                }}
                exit={{ opacity: 0, transition: { duration: 0.35 } }}
                transition={
                  reduced ? { duration: 0.15 } : { duration: EXPAND_MS / 1000, ease: EXPAND_EASE }
                }
              >
                {/* The label starts exactly over the button's own label (same size, colour and
                    position) and glides to the screen centre, so nothing jumps at click time. */}
                <motion.div
                  className="relative max-w-[58vw] text-center"
                  initial={{
                    x: door.dx,
                    y: door.dy,
                    scale: door.fontPx / FINAL_FONT_PX,
                    color: door.color,
                  }}
                  animate={{ x: 0, y: 0, scale: 1, color: enterTextColor }}
                  transition={
                    reduced
                      ? { duration: 0.15 }
                      : {
                          // Wait until the reveal has grown over the label's path, then glide.
                          delay: (EXPAND_MS * 0.2) / 1000,
                          duration: (EXPAND_MS * 0.8) / 1000,
                          ease: EXPAND_EASE,
                        }
                  }
                >
                  {logo && (
                    <motion.span
                      className="absolute bottom-full left-1/2 mb-[clamp(0.5rem,1.5vw,1rem)] flex -translate-x-1/2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: reduced ? 0 : 0.25, ease: 'easeOut' }}
                    >
                      <LogoIcon style={{ height: 'clamp(2rem, 4vw + 1rem, 3.5rem)' }} />
                    </motion.span>
                  )}
                  <span
                    className="block leading-tight font-bold"
                    style={{ fontSize: FINAL_FONT_PX }}
                  >
                    {text}
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};

export default AnimatedButton;
