import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "転職書類自動生成システム",
  description: "面談メモから履歴書・職務経歴書を自動生成するWebアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
