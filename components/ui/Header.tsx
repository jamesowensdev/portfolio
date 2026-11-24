"use client";

import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  // Clicking the link to the page you're already on scrolls it back to the top
  // (each page scrolls inside its own <main>, not the window)
  const handleClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href !== pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navItems = [
    { name: "About", href: "/about", hoverColor: "hover:text-indigo-400" },
    {
      name: "Research",
      href: "/research",
      hoverColor: "hover:text-orange-500",
    },
    {
      name: "Projects",
      href: "/projects",
      hoverColor: "hover:text-yellow-300",
    },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 left-0 w-full z-1000 px-6 py-6 md:px-10 md:py-10 flex justify-between items-center pointer-events-none"
    >
      <div className="pointer-events-auto">
        <Link
          href="/"
          onClick={(e) => handleClick(e, "/")}
          className="text-xl md:text-2xl font-bold tracking-tighter text-white cursor-none group"
        >
          JO
          <span className="text-orange-500 group-hover:text-yellow-300 transition-colors duration-500">
            .
          </span>
        </Link>
      </div>

      <nav className="flex items-center gap-4 md:gap-10 pointer-events-auto">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            onClick={(e) => handleClick(e, item.href)}
            className={`text-xs md:text-sm tracking-wide text-white/70 transition-all duration-300 cursor-none ${item.hoverColor} hover:opacity-100 hover:scale-105`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
    </motion.header>
  );
}
