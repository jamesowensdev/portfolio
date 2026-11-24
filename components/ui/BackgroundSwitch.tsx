"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import StarlingBackground from "@/components/ui/StarlingBackground";
import SkyBackground from "@/components/ui/SkyBackground";
import type { SkyVariant } from "@/components/ui/SkyScene";

/**
 * Every page has its own time of day, from golden hour on the home page
 * (where the starlings fly) through to night on the projects page. Only the
 * current background is mounted, so the starlings' animation loop and
 * listeners don't run anywhere but home.
 */
function variantFor(pathname: string): SkyVariant {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/research")) return "research";
  if (pathname.startsWith("/projects")) return "projects";
  return "about";
}

export default function BackgroundSwitch() {
  const variant = variantFor(usePathname());

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={variant}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        // keep the outgoing sky in place while the new one fades in
        exit={{ opacity: 0.999, transition: { duration: 0.8 } }}
        transition={{ duration: 0.8 }}
      >
        {variant === "home" ? (
          <StarlingBackground />
        ) : (
          <SkyBackground variant={variant} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
