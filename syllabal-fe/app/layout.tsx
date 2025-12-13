import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Epilogue, Lexend_Mega } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const epilogue = Epilogue({
  variable: "--font-epilogue",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const lexendMega = Lexend_Mega({
  variable: "--font-lexend-mega",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Syllabal - Fluency Through Conversation, Not Drills | AI Language Companion",
  description:
    "Practice real conversations with an AI companion that listens and responds in real-time. Skip flashcards and drills - start speaking your target language from Day One. Free to start, 10+ languages supported.",
  keywords:
    "language learning, AI language companion, conversation practice, speak language, language app, learn Spanish, learn French, learn Japanese, AI tutor, speaking practice, fluency, pronunciation, real conversations",
  openGraph: {
    title: "Syllabal - Fluency Through Conversation, Not Drills",
    description:
      "Practice real conversations with an AI companion. Skip flashcards - start speaking from Day One.",
    url: "https://syllabal.com",
    siteName: "Syllabal",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Syllabal - AI Language Companion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Syllabal - Fluency Through Conversation, Not Drills",
    description:
      "Practice real conversations with an AI companion. Skip flashcards - start speaking from Day One.",
    images: ["/og-image.png"],
  },
  robots: "index, follow",
  metadataBase: new URL("https://syllabal.com"),
  alternates: {
    canonical: "https://syllabal.com",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#E07B67",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${epilogue.variable} ${lexendMega.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
