'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  cubicBezier,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import AnimatedButton from './AnimatedButton';

const ConversionCTA = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener('change', updateViewport);
    return () => mediaQuery.removeEventListener('change', updateViewport);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const reduceMotion = useReducedMotion();
  // Spring-smoothed progress so wheel steps and trackpad jitter do not reach the transforms.
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35 });
  const split = (to: number) => (reduceMotion ? 0 : to);
  const range = { ease: cubicBezier(0.22, 1, 0.36, 1) };
  const leftX = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? 0 : -80)], range);
  const rightX = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? 0 : 80)], range);
  const leftY = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? -90 : 0)], range);
  const rightY = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? 90 : 0)], range);
  const leftRotate = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? -1.5 : -2.5)], range);
  const rightRotate = useTransform(progress, [0.3, 0.75], [0, split(isMobile ? 1.5 : 2.5)], range);
  // The halves swing about the seam they tear along.
  const leftOrigin = isMobile ? '50% 100%' : '100% 100%';
  const rightOrigin = isMobile ? '50% 0%' : '0% 100%';

  return (
    <motion.section
      ref={sectionRef}
      className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: { opacity: 0, y: 70, scale: 0.96 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.12 },
        },
      }}
    >
      <motion.div className="ticket-cta mx-auto grid max-w-7xl lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div
          className="ticket-main rounded-3xl bg-gray-900 p-7 sm:p-10 lg:rounded-r-none lg:p-14"
          style={{ x: leftX, y: leftY, rotate: leftRotate, transformOrigin: leftOrigin }}
          variants={{ hidden: { opacity: 0, x: -35 }, visible: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <span
            className="pointer-events-none absolute inset-0 -z-0 overflow-hidden rounded-[inherit]"
            aria-hidden="true"
          >
            <img
              src="/logo-icon.svg"
              alt=""
              className="absolute -right-12 -bottom-12 h-64 w-auto -rotate-12 opacity-[0.06] select-none lg:h-80"
            />
          </span>
          <span className="ticket-corner-hole ticket-corner-hole-tl" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-tr" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-bl" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-br" aria-hidden="true" />
          <h2 className="section-title max-w-3xl leading-tight text-white">
            Make the search for your stay simpler.
          </h2>
          <p className="section-description mt-5 max-w-2xl leading-relaxed text-white/65">
            Browse the app, compare the details that matter, and choose a room that fits your plans.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <AnimatedButton
              enter
              logo
              text="Find a Stay"
              href="https://app.pgbee.co.in/search"
              className="text-button w-full rounded-full border border-white/30 bg-white px-7 py-3.5 font-bold text-gray-900 hover:bg-yellow-300 sm:w-auto sm:min-w-[170px] sm:px-8 sm:py-4"
            />
            <AnimatedButton
              enter
              logo
              enterColor="#000"
              enterTextColor="#fff"
              text="List Your Property"
              href="https://owners.pgbee.co.in"
              className="text-button w-full rounded-full border border-white/30 bg-transparent px-7 py-3.5 font-bold text-white hover:bg-white/10 sm:w-auto sm:min-w-[190px] sm:px-8 sm:py-4"
            />
          </div>
        </motion.div>

        <motion.div
          className="ticket-owner rounded-3xl border-t border-white/10 bg-yellow-400 p-7 sm:p-10 lg:rounded-l-none lg:border-t-0 lg:border-l lg:p-14"
          style={{ x: rightX, y: rightY, rotate: rightRotate, transformOrigin: rightOrigin }}
          variants={{ hidden: { opacity: 0, x: 35 }, visible: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <span className="ticket-corner-hole ticket-corner-hole-tl" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-tr" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-bl" aria-hidden="true" />
          <span className="ticket-corner-hole ticket-corner-hole-br" aria-hidden="true" />
          <h3 className="text-card-title leading-tight font-bold text-gray-900">
            Talk to the PgBee team.
          </h3>
          <p className="text-body mt-5 leading-relaxed text-gray-900/65">
            Questions about a listing, booking, or getting started as an owner?
          </p>
          <a
            href="mailto:pgbee.company@gmail.com"
            className="mt-6 inline-block border-b-2 border-gray-900 pb-1 font-bold text-gray-900 hover:border-transparent"
          >
            pgbee.company@gmail.com
          </a>
          <img
            src="/logo-icon.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-7 bottom-7 h-12 w-auto opacity-15 select-none sm:right-10 sm:bottom-10 sm:h-16 lg:right-14 lg:bottom-14 lg:h-20"
          />
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default ConversionCTA;
