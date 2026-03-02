import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plan Estratégico | Gestión Empresarial",
  description: "Gestión de planes estratégicos a 3 años, OKRs y seguimiento",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
