// app/layout.tsx
import "./globals.css";
import { Metadata } from "next";

import Header from "@/components/ui/Header";
import CustomCursor from "@/components/ui/CustomCursor";
import BackgroundSwitch from "@/components/ui/BackgroundSwitch";
import MotionProvider from "@/components/ui/MotionProvider";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://jamesowens.xyz"),
  title: {
    default: "James Owens | PhD Researcher in Spatial Ecology",
    template: "%s | James Owens",
  },
  description: "PhD Researcher in Spatial Ecology and Data Scientist.",
  openGraph: {
    title: "James Owens | PhD Researcher in Spatial Ecology",
    description: "PhD Researcher in Spatial Ecology and Data Scientist.",
    url: "https://jamesowens.xyz",
    siteName: "James Owens Portfolio",
    images: [
      {
        url: "https://jamesowens.xyz/opengraph-image.png?v=1",
        width: 1200,
        height: 630,
        alt: "James Owens - Spatial Ecology & Data Science Portfolio",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable}`}
    >
      <body className={`${inter.className} bg-[#050214] antialiased`}>
        <MotionProvider>
          <BackgroundSwitch />

          <Header />
          <CustomCursor />

          <div className="relative w-full h-full z-10 pointer-events-none">
            <div className="pointer-events-auto">{children}</div>
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
