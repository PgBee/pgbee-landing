'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const STATIC_ASSETS = [
  '/PgBee.svg',
  '/pgbee-icon.png',
  '/logo-icon.svg',
  '/hero-image.png',
  '/how-step-1.png',
  '/how-step-2.png',
  '/how-step-3.png',
  '/back.png',
  '/logo.png',
  '/logo-dark.png',
  '/logo-icon.png',
];

const FRAME_COUNT = 180;
const pad4 = (i: number) => String(i + 1).padStart(4, '0');

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
    if (img.complete) resolve();
  });
}

async function preloadAll(urls: string[], concurrency: number, onProgress: () => void) {
  let index = 0;
  const worker = async () => {
    while (index < urls.length) {
      const current = index;
      index += 1;
      await preloadImage(urls[current]);
      onProgress();
    }
  };
  const workers = Array.from({ length: Math.min(concurrency, urls.length) }, () => worker());
  await Promise.all(workers);
}

export default function InitialLoader({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(0);
  const [total, setTotal] = useState(1);
  const [done, setDone] = useState(false);

  const percent = useMemo(
    () => Math.min(100, Math.round((loaded / Math.max(1, total)) * 100)),
    [loaded, total]
  );

  useEffect(() => {
    let cancelled = false;
    const mobile = window.matchMedia('(max-width: 639px)').matches;
    const frameDir = mobile ? '/sequence-mobile-web' : '/sequence-web';
    const frameUrls = Array.from({ length: FRAME_COUNT }, (_, i) => `${frameDir}/${pad4(i)}.webp`);
    const urls = [...STATIC_ASSETS, ...frameUrls];

    setTotal(urls.length);

    const mark = () => {
      if (!cancelled) setLoaded((v) => v + 1);
    };

    const timeout = window.setTimeout(() => {
      if (!cancelled) setDone(true);
    }, 15000);

    (async () => {
      try {
        // Start font loading in parallel with images.
        const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
        await Promise.all([preloadAll(urls, mobile ? 8 : 12, mark), fonts?.catch(() => undefined)]);
      } finally {
        window.clearTimeout(timeout);
        if (!cancelled) setDone(true);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <>
      {children}
      <AnimatePresence>
        {!done && (
          <motion.div
            key="initial-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f7f7f3]"
            role="status"
            aria-live="polite"
            aria-label="Loading website"
          >
            <div className="mb-8 flex items-center gap-3">
              <img src="/pgbee-icon.png" alt="" className="h-10 w-10 object-contain" />
              <span className="heading-font text-2xl font-black tracking-tight text-gray-900">
                PgBee
              </span>
            </div>

            <div className="w-[min(280px,72vw)]">
              <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
                <motion.div
                  className="h-full rounded-full bg-[#ffe536]"
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ ease: 'easeOut', duration: 0.2 }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-black/45 uppercase">
                <span>Loading</span>
                <span className="tabular-nums">{percent}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
