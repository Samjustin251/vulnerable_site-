
import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'SOC Operations Platform',
  description: 'Security Operations Center Dashboard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="h-screen w-screen flex overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
        <aside className="h-full z-20">
          <Sidebar />
        </aside>
        <main className="flex-1 h-full overflow-hidden relative flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
