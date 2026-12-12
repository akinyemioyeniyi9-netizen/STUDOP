import type { ReactNode } from 'react';
import './globals.css';
export const metadata = { title: 'StudOp — design system preview', description: 'Engineering-only design system specimen', robots: { index: false, follow: false }, icons:{icon:[{url:'/brand/favicon.svg',type:'image/svg+xml'},{url:'/brand/favicon.ico'}],apple:'/brand/app-icon-180.png'} };
export default function Layout({children}:{children:ReactNode}) { return <html lang="en-GB" suppressHydrationWarning><body>{children}</body></html>; }
