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
  title: "Syllabal App - Practice Languages with AI",
  description:
    "Practice real conversations with an AI companion that listens and responds in real-time. Start speaking your target language from Day One.",
  openGraph: {
    title: "Syllabal App - Practice Languages with AI",
    description:
      "Practice real conversations with an AI companion. Start speaking from Day One.",
    url: "https://app.syllabal.com",
    siteName: "Syllabal",
    type: "website",
  },
  robots: "index, follow",
  metadataBase: new URL("https://app.syllabal.com"),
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
