import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { MarqueeBanner } from "@/components/saju/marquee-banner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "웃긴 사주 ㅋㅋ",
  description: "생일 알려주면 오늘 사주 봐줌",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <MarqueeBanner />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
