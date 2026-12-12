import type {ReactNode} from 'react';
import {ThemeProvider} from './shell';
import './globals.css';
export const metadata={title:'StudOp Mathematics — development preview',description:'Year 7 mathematics, England-aligned candidate learning experience.',robots:{index:false,follow:false},icons:{icon:[{url:'/brand/favicon.svg',type:'image/svg+xml'},{url:'/brand/favicon.ico'}],apple:'/brand/app-icon-180.png'}};
export default function Layout({children}:{children:ReactNode}){return <html lang="en-GB" suppressHydrationWarning><body><ThemeProvider>{children}</ThemeProvider></body></html>;}
