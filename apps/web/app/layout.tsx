import type { ReactNode } from 'react';
export const metadata = { title: 'StudOp — engineering preview', robots: { index: false, follow: false } };
export default function Layout({children}:{children:ReactNode}) { return <html lang="en-GB"><body>{children}</body></html>; }
