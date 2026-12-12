import Link from 'next/link';
import {PublicFrame} from '../shell';
import {Catalogue} from '../catalogue';
export default function Page(){return <PublicFrame><section className="page-intro"><p className="eyebrow">COURSE OVERVIEW / ENGLAND</p><h1>Year 7 Mathematics</h1><p className="lead">Nine proposed core units and six prerequisite bridge modules, based on the StudOp curriculum specification. No lessons are published.</p><Link className="button primary" href="/workspace/learn/">Explore in the workspace</Link></section><Catalogue/><section className="card future-card"><h2>Future courses</h2><p>Other years and subjects are outside Release 1.0 and cannot be launched. Supplemental content remains subject to separate approval.</p></section></PublicFrame>;}
