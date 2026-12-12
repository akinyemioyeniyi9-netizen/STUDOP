import Link from 'next/link';
import {PublicFrame} from './shell';
export default function NotFound(){return <PublicFrame><section className="page-intro"><h1>Page not available</h1><p>This page or course is not available in the StudOp development preview.</p><Link className="button primary" href="/curriculum/">Explore Year 7</Link></section></PublicFrame>;}
