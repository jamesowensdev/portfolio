import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Using geographic profiling and agent-based movement models to locate wildlife breeding sites from sighting data, with interactive demos.",
};

export default function ResearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
