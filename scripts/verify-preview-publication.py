import hashlib, json, os, pathlib, shutil, sys
src=pathlib.Path(sys.argv[1]).resolve()
evidence=pathlib.Path(sys.argv[2]).resolve()
notices=pathlib.Path(sys.argv[3]).resolve()
report=json.loads((evidence/'preview/redistribution.json').read_text())
revision=json.loads((src/'preview-revision.json').read_text())
assert report['source']==os.environ['SOURCE_SHA']==revision['source']
assert revision['build']==os.environ['BUILD_SHA']
assert not report['unclassified'] and not report['missingEmbedded']
assert {p['name']+'@'+p['version'] for p in report['packages']}=={'next@15.5.29','@swc/helpers@0.5.15','react-dom@19.1.5','react@19.1.5','scheduler@0.26.0'}
assert {p['name'] for p in report['embedded']}=={'process','path-to-regexp','react-dom','react','scheduler','react-server-dom-webpack'}
assert report['moduleCount']>=300 and report['generated']
audit=json.loads((evidence/'preview/audit.json').read_text())
assert all(v==0 for v in audit['metadata']['vulnerabilities'].values())
matrix=json.loads((evidence/'shell-project-path/results.json').read_text())
assert len(matrix)==36 and all(r['status']=='PASS' for r in matrix)
assert sum(r.get('routes',0) for r in matrix)==351 and sum(r.get('axeScans',0) for r in matrix)==351
expected={f['path']:f for f in report['files'] if not any(p.startswith('.') for p in pathlib.PurePosixPath(f['path']).parts)}
actual={str(p.relative_to(src)):p for p in src.rglob('*') if p.is_file()}
assert set(actual)==set(expected)|{'preview-revision.json'},(set(actual)-set(expected),set(expected)-set(actual))
for name,record in expected.items():
 p=actual[name]
 assert not p.is_symlink() and p.stat().st_size==record['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==record['sha256'],name
assert len(list(src.glob('_next/static/chunks/polyfills-*.js')))==1
for name in ['core-js-3.38.1','object-assign-4.1.1','whatwg-fetch-3.0.0','fromentries','tc39-object-from-entries','tc39-relative-indexing','tc39-has-own']:
 assert (notices/(name+'.txt')).is_file()
 assert 'Permission is hereby granted' in (notices/(name+'.txt')).read_text(),name
# Preserve Apache text already collected from actual installed SWC package.
swc=[p for p in report['packages'] if p['name']=='@swc/helpers'][0]
from urllib.parse import quote
lic=src/'third-party-notices'/quote('@swc/helpers@0.5.15',safe='')
apache=[lic/n for n in swc['notices'] if 'apache license' in (lic/n).read_text(errors='replace').lower()]
assert apache
supp=src/'third-party-notices'/'polyfill-supplement'
shutil.copytree(notices,supp)
shutil.copyfile(apache[0],supp/'Apache-2.0.txt')
# No learner data or new modules; verify preview labels and noindex.
html=(src/'index.html').read_text()
assert 'development preview' in html and 'noindex' in html
assert 'lessons are not yet published' in html
# Do not include internal CI paths, installed dependency code or audit reports.
print(json.dumps({'source':revision['source'],'build':revision['build'],'verifiedFiles':len(expected),'matrix':351,'embeddedNoticeGroups':len(report['embedded']),'generatedModules':len(report['generated']),'supplementalNotices':7,'status':'PASS'}))
