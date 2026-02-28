import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SalarisNL – Anoniem salarissen vergelijken in Nederland',
  description:
    'Vergelijk en deel anoniem salarissen in Nederland. Ontdek wat jouw functie verdient.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body className={`${geist.className} bg-gray-50 min-h-screen flex flex-col`}>
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-indigo-600 hover:text-indigo-700">
              SalarisNL
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/salarissen"
                className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Salarissen
              </Link>
              <Link
                href="/vergelijken"
                className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Vergelijken
              </Link>
              <Link
                href="/toevoegen"
                className="px-3 py-2 text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors"
              >
                + Toevoegen
              </Link>
            </div>
          </nav>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} SalarisNL – Alle salarissen zijn anoniem en vrijwillig ingediend.
              </p>
              <div className="flex gap-4 text-sm text-gray-500">
                <Link href="/salarissen" className="hover:text-indigo-600">Salarissen</Link>
                <Link href="/toevoegen" className="hover:text-indigo-600">Toevoegen</Link>
                <Link href="/vergelijken" className="hover:text-indigo-600">Vergelijken</Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
