import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "امتحان ع السخان | مستر عمرو البارودي",
  description: "منصة امتحانات ومراجعات مستر عمرو البارودي",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
