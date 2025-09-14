import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Stock Analytics Dashboard',
  description: 'Real-time stock analytics and comparison dashboard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans min-h-screen bg-background text-foreground" suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}