import type {ReactNode} from 'react';
import {ThemeProvider} from './shell';
import {assetPath} from './asset-path';
import './globals.css';
export const metadata={title:'StudOp Mathematics — development preview',description:'Year 7 mathematics, England-aligned candidate learning experience.',robots:{index:false,follow:false},icons:{icon:[{url:assetPath('/brand/favicon.svg'),type:'image/svg+xml'},{url:assetPath('/brand/favicon.ico')}],apple:assetPath('/brand/app-icon-180.png')}};
export default function Layout({children}:{children:ReactNode}){return <html lang="en-GB" suppressHydrationWarning><body><style>{['Lato-Regular.ttf','Lato-Bold.ttf','PlayfairDisplay.ttf'].map((f,i)=>'@font-face{font-family:'+(i===2?'"Playfair Display"':'Lato')+';src:url("'+assetPath('/fonts/'+f)+'") format("truetype");font-weight:'+(['400','700','400 900'][i])+';font-display:swap}').join('\n')}</style><ThemeProvider>{children}</ThemeProvider></body></html>;}
