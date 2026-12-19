import type { Metadata } from 'next';
import './globals.css';
import { getServerLanguage } from '@/lib/i18n/server';
import { getServerTheme } from '@/lib/theme/server';

export const metadata: Metadata = {
  title: 'Carefolio — Connected Patient Records & Clinical Triage',
  description:
    'Convert paper prescriptions and lab reports into structured records and share a 10-second safety summary with any doctor via QR.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [lang, theme] = await Promise.all([
    getServerLanguage(),
    getServerTheme(),
  ]);

  return (
    <html
      lang={lang}
      className={`h-full antialiased ${theme === 'dark' ? 'dark' : ''}`}
    >
      <body className="min-h-full bg-page text-ink font-sans selection:bg-[#0f766e]/20 selection:text-accent-text transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
