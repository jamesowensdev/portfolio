import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Technical projects bridging ecology and software: agent-based models, a geographic profiling pipeline and local-LLM research tooling.",
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
