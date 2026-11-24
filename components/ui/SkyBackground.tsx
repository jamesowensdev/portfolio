"use client";

import { useRef } from "react";
import SkyScene, {
  Grain,
  type ScrollProgress,
  type SkyVariant,
} from "@/components/ui/SkyScene";

/** Background for the inner pages: the same painted sky, no birds. */
export default function SkyBackground({ variant }: { variant: SkyVariant }) {
  const progress = useRef<ScrollProgress>({ target: 0, current: 0 });

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full overflow-hidden bg-[#050214] z-0 pointer-events-none"
    >
      <SkyScene variant={variant} progress={progress} />
      <Grain />
    </div>
  );
}
