import { readFileSync, writeFileSync } from 'node:fs';
const roots = JSON.parse(readFileSync('evidence-ci/dependencies.json','utf8'));
const components = new Map(), edges = new Map();
function walk(name, node, parent) {
  if (!node || typeof node !== 'object') return;
  const version = node.version;
  const ref = name + '@' + version;
  if (typeof version !== 'string' || !version) throw new Error('Unversioned dependency: '+name);
  const purl = 'pkg:npm/' + name.split('/').map(encodeURIComponent).join('/') + '@' + encodeURIComponent(version);
  components.set(ref, {type:'library', name, version, 'bom-ref':ref, purl});
  if (!edges.has(ref)) edges.set(ref,new Set());
  if (parent) edges.get(parent).add(ref);
  for (const field of ['dependencies','devDependencies','optionalDependencies']) for (const [n,v] of Object.entries(node[field] || {})) walk(n,v,ref);
}
for (const root of roots) walk(root.name,root);
if (!components.size) throw new Error('Empty dependency inventory');
writeFileSync('evidence-ci/sbom.cdx.json',JSON.stringify({bomFormat:'CycloneDX',specVersion:'1.6',version:1,components:[...components.values()],dependencies:[...edges].map(([ref,values])=>({ref,dependsOn:[...values]}))},null,2));
