import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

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
      <body className="antialiased" style={{ background: '#f9fafc' }}>
        <div className="flex min-h-screen">
          <Navbar />
          <main className="flex-1" style={{ marginRight: '260px' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}