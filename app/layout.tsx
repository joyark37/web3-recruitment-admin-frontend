import './globals.css';
import { redirect } from 'next/navigation';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check if we have auth in localStorage - this is a client-side check
  // The actual redirect happens in the client components
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
