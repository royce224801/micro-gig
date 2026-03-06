import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Micro-Gig | Internship Platform",
  description:
    "Connect with micro-internship opportunities. Build skills, earn experience, and launch your career.",
  keywords: [
    "internship",
    "micro-gig",
    "student jobs",
    "freelance",
    "career",
    "skills",
  ],
  authors: [{ name: "Micro-Gig Platform" }],
  openGraph: {
    title: "Micro-Gig | Internship Platform",
    description:
      "Connect with micro-internship opportunities. Build skills, earn experience, and launch your career.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
