import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "محاسبة الحر - نظام محاسبي للفري لانسر",
  description: "تطبيق محاسبي شامل لإدارة إيرادات ومصروفات وعملاء وفواتير الفري لانسر",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-sans bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}