import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { I18nProvider } from "@/components/I18nProvider";
import { WalletProvider } from "@/components/WalletProvider";
import { config } from "@/lib/config";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const title = "RemitSure | Send money home for a purpose";
const description =
  "Send money for school fees, rent or hospital bills and be sure it is used for it. Funds are locked for the payee you choose, and refunded if they are not claimed.";

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title,
  description,
  openGraph: { title, description, siteName: "RemitSure", type: "website", url: "/" },
  twitter: { card: "summary", title, description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col overflow-x-hidden font-sans antialiased">
        <I18nProvider>
          <WalletProvider>
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 sm:px-6">{children}</main>
            <Footer />
          </WalletProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
