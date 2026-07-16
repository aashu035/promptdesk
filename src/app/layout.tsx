import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PromptDesk — Version, Test & Evaluate LLM Prompts",
  description:
    "PromptDesk lets teams version their prompts like code, run them against test sets, and see exactly which version performs better — and how much it costs — before shipping.",
  keywords: [
    "LLM",
    "prompt engineering",
    "prompt testing",
    "AI evaluation",
    "prompt versioning",
  ],
  openGraph: {
    title: "PromptDesk — Version, Test & Evaluate LLM Prompts",
    description:
      "Version your prompts like code. Compare cost, latency and quality across models.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
