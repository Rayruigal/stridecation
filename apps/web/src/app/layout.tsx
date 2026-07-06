import type { Metadata } from "next";
import { Fraunces, Barlow_Condensed } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import "./globals.css";

// Two registers (DESIGN_SYSTEM.md): Fraunces = travel/emotive, Barlow Condensed
// caps = data/logistics. Body is the system stack.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});
const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Milemoir — race the world",
  description:
    "Destination-first marathon discovery with live registration intel: price tiers, capacity, lottery windows.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const messages = await getMessages();
  return (
    <html lang="en" className={`${fraunces.variable} ${barlow.variable} h-full`}>
      <body className="min-h-full bg-sand text-asphalt antialiased">
        <NextIntlClientProvider messages={messages}>
          <div className="mx-auto w-full max-w-[430px] min-h-screen">{children}</div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
