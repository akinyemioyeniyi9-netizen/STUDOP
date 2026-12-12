import Link from 'next/link';
import {notFound} from 'next/navigation';
import {sections,sectionTitle} from '../../curriculum';
import {Catalogue} from '../../catalogue';
export const dynamicParams=false;
export function generateStaticParams(){return sections.map(([section])=>({section}));}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!sections.some(s=>s[0]===section))notFound();
 return <><section className="page-intro"><p className="eyebrow">ANONYMOUS WORKSPACE / YEAR 7</p><h1>{sectionTitle(section)}</h1><p className="lead">{sections.find(s=>s[0]===section)?.[2]}</p><p className="notice">Development preview — no approved learning content is available yet.</p></section>{section==='dashboard'?<><div className="feature-grid">{sections.filter(s=>s[0]!=='dashboard').map(([id,title,desc])=><article className="card" key={id}><h2>{title}</h2><p>{desc}</p><Link className="button secondary" href={'/workspace/'+id+'/'}>Open {title.toLowerCase()}</Link></article>)}</div><section className="card future-card"><h2>Learning progress</h2><p>No assessed learning records. Progress will be based on actual evidence once approved lessons and assessment are available.</p></section></>:section==='learn'?<Catalogue/>:<section className="card future-card"><h2>Not available yet</h2><p>{section==='progress'?'No learner mastery records have been created.':section==='resources'?'No approved downloads or offline learning packs are available.':section==='practise'?'Practice becomes available after the mathematical and educational engines are approved.':'Challenges will be private and based on verified learning evidence.'}</p><Link className="button secondary" href="/workspace/learn/">Explore proposed topics</Link></section>}</>;
}
