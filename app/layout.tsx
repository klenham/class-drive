import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Archive — class file share",
  description: "A shared drive for the class to upload and grab files.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
