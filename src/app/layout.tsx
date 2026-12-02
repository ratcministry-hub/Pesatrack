import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'PesaTrack — Know where your money goes', description: 'Personal and household money management for Kenya.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
