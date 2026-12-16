'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import HamburgerIcon from './HamburgerIcon';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import ContactMailOutlinedIcon from '@mui/icons-material/ContactMailOutlined';
import AnimatedButton from './AnimatedButton';

const Navbar = () => {
  const [openMenu, setOpenMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNavItem, setHoveredNavItem] = useState<string | null>(null);
  // Last measured pill position, kept so the pill can fade out in place when the group is left.
  const [pillRect, setPillRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const showPill = (label: string) => {
    const el = linkRefs.current[label];
    if (el) {
      setPillRect({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    }
    setHoveredNavItem(label);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const menuOptions = [
    {
      text: 'About',
      icon: <InfoOutlinedIcon />,
      href: '/#about',
    },
    {
      text: 'How it Works',
      icon: <WorkOutlineIcon />,
      href: '/#work',
    },
    {
      text: 'Contact',
      icon: <ContactMailOutlinedIcon />,
      href: '/#contact',
    },
  ];
  return (
    <motion.nav
      className={`sticky top-0 right-0 left-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 py-2 shadow-sm backdrop-blur-md' : 'bg-white/0 py-4'
      }`}
      initial={{ y: -20, opacity: 1 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 cursor-pointer items-center gap-4">
          {/* app/icon.png is a Next metadata route, so the image optimizer cannot read /icon.png. */}
          <Image
            src="/pgbee-icon.png"
            alt="PgBee Icon"
            width={32}
            height={32}
            className="h-8 w-8 sm:h-10 sm:w-10"
            priority
          />
          {/* <Image
            src={isScrolled ? '/logo.png' : '/logo-dark.png'}
            alt="PgBee Logo"
            width={100}
            height={25}
            className="h-auto w-10 sm:w-28"
            priority
          /> */}
        </Link>
        <div
          className="relative hidden items-center gap-1 lg:flex xl:gap-3"
          onMouseLeave={() => setHoveredNavItem(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setHoveredNavItem(null);
            }
          }}
        >
          <AnimatePresence initial={false}>
            {hoveredNavItem && pillRect && (
              <motion.span
                key="navbar-hover-pill"
                className="pointer-events-none absolute z-0 rounded-full bg-gray-900/5"
                initial={{
                  left: pillRect.left,
                  top: pillRect.top,
                  width: pillRect.width,
                  height: pillRect.height,
                  scaleX: 0.88,
                  scaleY: 0.92,
                  opacity: 0,
                }}
                animate={{
                  left: pillRect.left,
                  top: pillRect.top,
                  width: pillRect.width,
                  height: pillRect.height,
                  scaleX: 1,
                  scaleY: 1,
                  opacity: 1,
                }}
                exit={{
                  scaleX: 0.88,
                  scaleY: 0.92,
                  opacity: 0,
                  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{
                  left: { type: 'spring', stiffness: 70, damping: 18, mass: 1, delay: 0.15 },
                  top: { type: 'spring', stiffness: 70, damping: 18, mass: 1, delay: 0.15 },
                  width: { type: 'spring', stiffness: 70, damping: 18, mass: 1, delay: 0.15 },
                  height: { type: 'spring', stiffness: 70, damping: 18, mass: 1, delay: 0.15 },
                  scaleX: { duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
                  scaleY: { duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
                }}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>
          {[
            { label: 'About', href: '/#about' },
            { label: 'How it Works', href: '/#work' },
            { label: 'Contact', href: '/#contact' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              ref={(el) => {
                linkRefs.current[item.label] = el;
              }}
              onMouseEnter={() => showPill(item.label)}
              onFocus={() => showPill(item.label)}
              className="relative z-10 inline-flex min-h-11 items-center rounded-full px-3 text-body font-semibold text-gray-700 transition-colors duration-200 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30 xl:px-4"
            >
              {item.label}
            </Link>
          ))}
          <AnimatedButton
            enter
            logo
            text="List Your Property"
            href="https://owners.pgbee.co.in"
            enterColor="#000"
            enterTextColor="#fff"
            className="rounded-full border border-gray-900/20 bg-transparent px-4 py-2.5 text-button font-bold text-gray-900 shadow-none transition-colors duration-300! hover:bg-gray-900 hover:text-white xl:px-6"
          />
          <AnimatedButton
            enter
            logo
            text="Find a Stay"
            href="https://app.pgbee.co.in/search"
            className={`rounded-full px-4 py-2.5 text-button font-bold text-gray-900 shadow-none transition-colors duration-300! xl:px-6 ${
              isScrolled ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-white hover:bg-gray-100'
            }`}
          />
        </div>
        <div className="z-50 flex items-center justify-center lg:hidden">
          <HamburgerIcon isOpen={openMenu} toggle={() => setOpenMenu(!openMenu)} />
        </div>
      </div>
      <Drawer
        open={openMenu}
        onClose={() => setOpenMenu(false)}
        anchor="right"
        transitionDuration={400}
      >
        <Box
          sx={{
            width: 'min(320px, 85vw)',
            background: '#fff',
            height: '100%',
            overflowY: 'auto',
            borderTopLeftRadius: 24,
            borderBottomLeftRadius: 24,
            boxShadow: 4,
            p: 3,
          }}
          role="presentation"
        >
          <div className="flex items-center justify-between">
            <Image
              src="/pgbee-icon.png"
              alt="PgBee"
              width={32}
              height={32}
              className="h-8 w-8"
            />
            <button
              type="button"
              onClick={() => setOpenMenu(false)}
              aria-label="Close menu"
              className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-gray-700 hover:bg-gray-100"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <List sx={{ mt: 1 }}>
            {menuOptions.map((item) => (
              <ListItem key={item.text} disablePadding sx={{ mb: 2 }}>
                <ListItemButton
                  component="a"
                  href={item.href}
                  onClick={() => setOpenMenu(false)}
                  sx={{
                    borderRadius: 3,
                    background: '#f6f6f6',
                    py: 1.5,
                    transition: 'background-color var(--hover-out-duration) var(--hover-ease), transform var(--hover-out-duration) var(--hover-ease)',
                    '@media (hover: hover)': {
                      '&:hover': {
                        background: '#ffe536',
                        transform: 'scale(1.02)',
                        transition:
                          'background-color var(--hover-in-duration) var(--hover-ease) var(--hover-delay), transform var(--hover-in-duration) var(--hover-ease) var(--hover-delay)',
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                  <ListItemText
                    primary={<span className="text-body font-semibold">{item.text}</span>}
                  />
                </ListItemButton>
              </ListItem>
            ))}
            <ListItem disablePadding sx={{ mt: 3, display: 'block' }}>
              <AnimatedButton
                enter
                logo
                text="Find a Stay"
                href="https://app.pgbee.co.in/search"
                className="w-full rounded-xl bg-yellow-400 py-3 text-button font-bold text-gray-900 shadow-none transition-colors duration-300 hover:bg-yellow-500"
              />
            </ListItem>
            <ListItem disablePadding sx={{ mt: 2, display: 'block' }}>
              <AnimatedButton
                enter
                logo
                text="List Your Property"
                href="https://owners.pgbee.co.in"
                enterColor="#000"
                enterTextColor="#fff"
                className="w-full rounded-xl bg-gray-900 py-3 text-button font-bold text-white shadow-md transition-all duration-300 hover:bg-gray-800"
              />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </motion.nav>
  );
};

export default Navbar;
