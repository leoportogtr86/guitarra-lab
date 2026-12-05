import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guitarra Lab · Por dentro do seu som",
  description: "Explore e desmonte três guitarras em 3D, com tutoriais sobre cada componente.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
