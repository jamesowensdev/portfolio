import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "James Owens: PhD researcher in spatial ecology at Queen's University Belfast, former software engineer. Background, skills and CV.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
