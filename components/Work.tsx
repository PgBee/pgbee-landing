'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  cubicBezier,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { MotionValue } from 'framer-motion';

const steps = [
  {
    title: 'Register',
    src: '/how-step-1.png',
    alt: 'Register: create a free account with Google',
    text: 'Create a free account and verify your details to access personalized listings and offers.',
    align: 'left',
  },
  {
    title: 'Search',
    src: '/how-step-2.png',
    alt: 'Search: filter verified hostels and PGs',
    text: 'Filter verified hostels & PGs by location, price and amenities to find the best matches.',
    align: 'right',
  },
  {
    title: 'Book',
    src: '/how-step-3.png',
    alt: 'Book: choose a room and complete the booking',
    text: 'Choose the room that suits you, review the details and complete the booking securely.',
    align: 'left',
  },
] as const;

// Each viewport class gets its own frame set and calibration. Desktop (>= 640px, the
// Tailwind `sm` breakpoint) uses the 16:9 sequence; portrait phones (< 640px) use the
// square sequence, which has different hold/motion boundaries.
type Segment = { to: number; motion: boolean };
type SequenceConfig = {
  frameCount: number;
  frameSrc: (i: number) => string;
  // Frame at which each step's screen takes over (found by inspecting the sequence).
  stepStartFrames: readonly number[];
  // Segments: [frames to reach, kind]. Static hold frames only need enough scroll to read
  // the text (holdShare of progress each). Every motion frame gets the same scroll,
  // scrubVhPerFrame, so the phone moves at a constant rate.
  segments: readonly Segment[];
  scrubVhPerFrame: number;
  holdShare: number;
  // how many frames to fetch in parallel
  concurrency: number;
};

const pad4 = (i: number) => String(i + 1).padStart(4, '0');

const DESKTOP: SequenceConfig = {
  frameCount: 180,
  frameSrc: (i) => `/sequence-web/${pad4(i)}.webp`,
  // 0-33 Register button, 34-60 phone rotates upright and crossfades to Search,
  // 61-102 Search hold, 103-149 phone flips to its back and returns to the Book screen,
  // 150-179 Book hold.
  stepStartFrames: [0, 54, 148],
  segments: [
    { to: 33, motion: false }, // Register hold
    { to: 60, motion: true }, // phone rotates upright
    { to: 102, motion: false }, // Search hold
    { to: 149, motion: true }, // flip to back and return
    { to: 179, motion: false }, // Book hold
  ],
  scrubVhPerFrame: 4.5,
  holdShare: 0.12,
  concurrency: 6,
};

// Square 1:1 sequence (public/sequence-mobile-web, see scripts/optimize-sequence.py).
// Measured from frame-to-frame pixel differences: still 0-24, rotate upright and crossfade
// to Search 24-70 (screen swaps around frame 48), still 70-102, flip to the back and return
// 102-158 (Book screen is in by ~142), still 158-179.
const MOBILE: SequenceConfig = {
  frameCount: 180,
  frameSrc: (i) => `/sequence-mobile-web/${pad4(i)}.webp`,
  stepStartFrames: [0, 48, 142],
  segments: [
    { to: 24, motion: false },
    { to: 70, motion: true },
    { to: 102, motion: false },
    { to: 158, motion: true },
    { to: 179, motion: false },
  ],
  scrubVhPerFrame: 3.5,
  holdShare: 0.12,
  concurrency: 4,
};

// Ease: near-linear inside motion with a soft ease at the ends, linear in holds.
const MOTION_EASE = cubicBezier(0.45, 0.05, 0.55, 0.95);
const HOLD_EASE = cubicBezier(0, 0, 1, 1);

// Anchors are derived from the config, not typed by hand; the section height follows too.
const calibrate = (cfg: SequenceConfig) => {
  const { segments, holdShare, scrubVhPerFrame } = cfg;
  const from = (i: number) => (i ? segments[i - 1].to : 0);
  const motionFrames = segments.reduce((n, s, i) => (s.motion ? n + s.to - from(i) : n), 0);
  const holdCount = segments.filter((s) => !s.motion).length;
  const motionShare = 1 - holdCount * holdShare;
  const anchorProgress: number[] = [0];
  const anchorFrames: number[] = [0];
  segments.forEach((s, i) => {
    const share = s.motion ? ((s.to - from(i)) / motionFrames) * motionShare : holdShare;
    anchorProgress.push(anchorProgress[i] + share);
    anchorFrames.push(s.to);
  });
  // guard float drift so the last anchor is exactly 1
  anchorProgress[anchorProgress.length - 1] = 1;
  return {
    ...cfg,
    anchorProgress,
    anchorFrames,
    anchorEasing: segments.map((s) => (s.motion ? MOTION_EASE : HOLD_EASE)),
    // extra scroll distance (in vh) on top of the 100dvh pinned stage
    scrubDistanceVh: (motionFrames * scrubVhPerFrame) / motionShare,
    // Scroll-snap targets: the midpoint of each hold segment, as progress 0-1.
    holdSnapProgress: segments.flatMap((s, i) =>
      s.motion ? [] : [(anchorProgress[i] + anchorProgress[i + 1]) / 2]
    ),
  };
};
type Calibration = ReturnType<typeof calibrate>;
const DESKTOP_CAL = calibrate(DESKTOP);
const MOBILE_CAL = calibrate(MOBILE);

const stepFromFrame = (cal: Calibration, frame: number) => {
  let a = 0;
  cal.stepStartFrames.forEach((f, i) => {
    if (frame >= f) a = i;
  });
  return a;
};

// Phones (below Tailwind's `sm` breakpoint) and portrait tablets (under 1024px wide). Subscribed with matchMedia so a resize or
// rotation switches the sequence without a reload; the server and first client render
// assume desktop.
const MOBILE_QUERY = '(max-width: 639px), (max-width: 1023px) and (orientation: portrait)';
const subscribeMobile = (cb: () => void) => {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useIsMobile = () =>
  React.useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  );

const Header = () => (
  <div className="mb-8 text-center sm:mb-10">
    <h2 className="section-title font-unbounded-display mb-4 sm:mb-6">
      Simple Steps to Your Perfect Stay
    </h2>
    <p className="section-description mx-auto max-w-3xl">
      Browse verified listings, compare rooms and prices, then contact or book your preferred stay
      through PgBee.
    </p>
  </div>
);

const SequenceCanvas = ({
  frame,
  enabled,
  cfg,
  className = 'absolute inset-0 h-full w-full',
}: {
  frame: MotionValue<number>;
  enabled: boolean;
  cfg: SequenceConfig;
  className?: string;
}) => {
  const { frameCount: FRAME_COUNT, frameSrc, concurrency } = cfg;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | null)[]>(Array(FRAME_COUNT).fill(null));
  const current = useRef(0);
  const raf = useRef(0);

  const draw = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // use the nearest loaded frame to the target
    let img: HTMLImageElement | null = null;
    for (let d = 0; d < FRAME_COUNT && !img; d++) {
      img = frames.current[current.current - d] ?? frames.current[current.current + d] ?? null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (img) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }, [FRAME_COUNT]);

  const schedule = React.useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(draw);
  }, [draw]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        if (frames.current[i]) return resolve();
        const img = new window.Image();
        img.onload = () => {
          if (cancelled) return resolve();
          frames.current[i] = img;
          if (Math.abs(i - current.current) < 4) schedule();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameSrc(i);
      });
    (async () => {
      await load(0);
      schedule();
      const order: number[] = [];
      for (let i = 8; i < FRAME_COUNT; i += 8) order.push(i);
      for (let i = 1; i < FRAME_COUNT; i++) if (i % 8) order.push(i);
      for (let k = 0; k < order.length && !cancelled; k += concurrency) {
        await Promise.all(order.slice(k, k + concurrency).map(load));
      }
    })();
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      schedule();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', resize);
    };
  }, [schedule, enabled, FRAME_COUNT, frameSrc, concurrency]);

  // `frame` is the smoothed, eased frame position; it is rounded only here, at draw time.
  useMotionValueEvent(frame, 'change', (v) => {
    const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(v)));
    if (idx === current.current) return;
    current.current = idx;
    schedule();
  });

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="PgBee app walkthrough: register, search and book"
      className={className}
    />
  );
};

const MAX_LEN = Math.max(...steps.map((s) => s.title.length));

// One persistent block. Its position slides between left and right, each letter slot
// rolls to the next word's letter, and the description cross-fades inside the same div.
// `compact` is the phone layout: a centered block above the phone, no left/right slide.
const MorphText = ({ index, compact = false }: { index: number; compact?: boolean }) => {
  const step = steps[index];
  const word = step.title.toUpperCase();
  return (
    <motion.div
      className={
        compact
          ? 'relative flex w-full flex-col items-center gap-2 text-center'
          : 'absolute bottom-0 left-0 flex w-full flex-col items-center gap-2 text-center sm:bottom-[8%] sm:left-[var(--l)] sm:w-[50%] sm:items-start sm:gap-[calc(var(--u)*1.2)] sm:text-left'
      }
      initial={compact ? undefined : ({ '--l': '4.5%' } as never)}
      animate={
        compact ? undefined : ({ '--l': step.align === 'right' ? '45.5%' : '4.5%' } as never)
      }
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h3
        aria-hidden
        className={`font-unbounded-display m-0 flex leading-[0.85] font-black tracking-tight text-black uppercase ${
          compact
            ? '[--word:clamp(2.5rem,13vw,4rem)]'
            : '[--word:clamp(40px,14vw,64px)] sm:[--word:calc(var(--u)*9.5)]'
        }`}
        style={{ fontSize: 'var(--word)' }}
      >
        {Array.from({ length: MAX_LEN }, (_, i) => word[i]).map((ch, i) => (
          <motion.span
            key={i}
            className="relative block overflow-hidden pb-[0.04em]"
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {ch && (
                <motion.span
                  key={`${ch}-${i}`}
                  className="block"
                  initial={{ y: '110%' }}
                  animate={{
                    y: 0,
                    transition: { duration: 0.5, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    y: '-110%',
                    transition: { duration: 0.3, delay: i * 0.015, ease: 'easeIn' },
                  }}
                >
                  {ch}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        ))}
      </h3>
      <div
        aria-hidden
        className={`relative w-full max-w-[90%] leading-snug text-[#6a6a6a] ${
          compact ? 'text-body' : 'text-[15px] sm:text-[length:calc(var(--u)*1.5)] sm:leading-[1.4]'
        }`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={step.title}
            className="m-0"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5 } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
          >
            {step.text}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Pinned scroll-scrub stage. Remounted (via `key`) when the viewport class changes, so each
// variant starts with its own frame cache, scroll mapping and snap markers.
const Pinned = ({ cal, mobile }: { cal: Calibration; mobile: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // anchors -> bezier-eased frame -> spring smoothing for scrubbing
  const rawFrame = useTransform(scrollYProgress, cal.anchorProgress, cal.anchorFrames, {
    ease: cal.anchorEasing,
    clamp: true,
  });
  const frame = useSpring(rawFrame, { stiffness: 260, damping: 40, mass: 0.6, restDelta: 0.001 });
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      // phones fetch later to spare mobile data
      { rootMargin: mobile ? '400px 0px' : '800px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mobile]);

  useMotionValueEvent(frame, 'change', (v) => {
    const next = stepFromFrame(cal, v);
    setActive((prev) => (prev === next ? prev : next));
  });

  // Phones: the intro heading is visible on entry, fades out as scrolling begins, and the
  // Register step text takes its place in the same slot above the phone.
  const introEnd = cal.holdShare * 0.4;
  const headOpacity = useTransform(scrollYProgress, [0, introEnd / 2], [1, 0]);
  const headY = useTransform(scrollYProgress, [0, introEnd / 2], [0, -24]);
  const stepOpacity = useTransform(scrollYProgress, [introEnd / 2, introEnd], [0, 1]);

  return (
    <section className="w-full bg-[#ffe536]">
      <div
        ref={ref}
        className="relative"
        style={{ height: `calc(100dvh + ${cal.scrubDistanceVh.toFixed(1)}vh)` }}
      >
        {/* Zero-height snap markers. Scroll progress p sits at p * scrubDistanceVh below the
            section top (progress 0 = section top at viewport top, 1 = bottom at viewport bottom). */}
        {cal.holdSnapProgress.map((p) => (
          <div
            key={p}
            aria-hidden
            className="pointer-events-none absolute left-0 h-0 w-px snap-start"
            style={{ top: `${(p * cal.scrubDistanceVh).toFixed(2)}vh` }}
          />
        ))}
        <div className="logo-pattern sticky top-0 isolate flex h-dvh h-screen flex-col items-center justify-center overflow-hidden">
          {mobile ? (
            <>
              {/* Square canvas pinned to the bottom. It is wider than the screen (the sequence
                  has empty margins either side of the phone, which are clipped), and capped by
                  height so the text slot above always keeps at least 40dvh. */}
              <div
                className="absolute bottom-0 left-1/2 aspect-square -translate-x-1/2"
                style={{ width: 'min(125vw, 60dvh)' }}
              >
                <SequenceCanvas frame={frame} enabled={near} cfg={cal} />
              </div>
              {/* Text slot: everything above the canvas, so text never overlaps the phone. */}
              <div
                className="absolute inset-x-0 top-0 flex items-center justify-center px-5 pt-16"
                style={{ height: 'calc(100dvh - min(125vw, 60dvh))' }}
              >
                <motion.div
                  aria-hidden
                  className="absolute inset-x-5 text-center"
                  style={{ opacity: headOpacity, y: headY }}
                >
                  <h2 className="section-title font-unbounded-display m-0 text-black">
                    Simple Steps to Your Perfect Stay
                  </h2>
                  <p className="section-description mt-2 leading-snug text-[#6ast6a6a]">
                    Browse verified listings, compare rooms and prices, then contact or book your
                    preferred stay through PgBee.
                  </p>
                </motion.div>
                <motion.div className="w-full" style={{ opacity: stepOpacity }}>
                  <MorphText index={active} compact />
                </motion.div>
              </div>
            </>
          ) : (
            <>
              <div
                className="relative"
                style={
                  {
                    '--u': 'min(1vw, 1.7778vh)',
                    width: 'min(100vw, 177.78vh)',
                    aspectRatio: '16 / 9',
                  } as React.CSSProperties
                }
              >
                <SequenceCanvas frame={frame} enabled={near} cfg={cal} />
              </div>
              <div className="pointer-events-none absolute top-1/2 left-1/2 aspect-video w-[min(100vw,177.78vh)] -translate-x-1/2 -translate-y-1/2 [--u:min(1vw,1.7778vh)]">
                <MorphText index={active} />
              </div>
            </>
          )}
          <div className="sr-only">
            <h2>Simple Steps to Your Perfect Stay</h2>
            {steps.map((s) => (
              <p key={s.title}>
                {s.title}: {s.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Work = () => {
  const prefersReduced = useReducedMotion();
  // Resolved after mount so server and first client render match (pinned layout).
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced]);
  const mobile = useIsMobile();

  if (reduce) {
    return (
      <section className="w-full bg-[#ffe536] py-16 sm:py-20 lg:py-28">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          <Header />
          <div className="flex flex-col gap-6">
            {steps.map((s) => (
              <div
                key={s.title}
                className="relative aspect-[1093/611] w-full overflow-hidden rounded-2xl shadow-lg"
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 1024px) 896px, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <Pinned
      key={mobile ? 'mobile' : 'desktop'}
      cal={mobile ? MOBILE_CAL : DESKTOP_CAL}
      mobile={mobile}
    />
  );
};

export default Work;
