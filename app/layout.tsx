import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Flex Living Reviews Dashboard',
  description: 'Manager dashboard for guest reviews',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
