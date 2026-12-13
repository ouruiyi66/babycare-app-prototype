from pathlib import Path
import re,json,sys
root=Path(__file__).resolve().parent.parent
source=[*root.glob('*.js'),*root.glob('*.css'),root/'index.html',root/'onboarding/index.html',root/'onboarding/app.js',root/'onboarding/app.css',root/'onboarding/generated.css']
texts='\n'.join(p.read_text(errors='ignore') for p in source if p.name!='preload-assets.js')
names=set(re.findall(r'[A-Za-z0-9_.-]+\.(?:png|webp|jpg|jpeg|svg|gif)',texts,re.I))
assets=[p.relative_to(root).as_posix() for d in ['assets','onboarding/assets'] for p in (root/d).rglob('*') if p.is_file() and p.name in names and p.parent.name not in {'animation','seat-tilt-frames','seat-tilt-recline'}]
critical=['onboarding/assets/84f49.lossless.webp','onboarding/assets/intro-animation-poster.png']
priority=['onboarding/assets/intro-animation.webp','assets/0cd6e.lossless.webp','assets/3cc85.svg','assets/714b7.webp','assets/6a300.svg','assets/f84c9.svg','assets/3fb59.webp','assets/4d107.svg','assets/47ed7.svg','assets/53f2e.webp','assets/ca8df.svg','assets/55cd5.webp','assets/4fdce.lossless.webp','assets/400e9.lossless.webp','assets/6c973.svg','assets/a317e.svg','assets/80516.svg','assets/9e11a.svg','assets/6f543.svg','assets/cat-welcome-transparent.webp']
missing=[p for p in critical+priority if not (root/p).is_file()]
if missing:sys.exit('Missing required artwork: '+', '.join(missing))
background=list(dict.fromkeys(priority+sorted(assets)))
background=[p for p in background if p not in critical]
p=root/'preload-assets.js';s=p.read_text();pattern=r'critical=(\[.*?\]),background=(\[.*?\]);';replacement='critical='+json.dumps(critical,ensure_ascii=False,separators=(',',':'))+',background='+json.dumps(background,ensure_ascii=False,separators=(',',':'))+';';new,n=re.subn(pattern,lambda _:replacement,s,count=1,flags=re.S)
if n!=1:sys.exit('Cannot locate preload manifest')
if '--check' in sys.argv:
 if new!=s:sys.exit('Preload manifest is out of date. Run python3 tools/build-preload.py')
else:p.write_text(new)
print(f'Core {len(critical)}, background {len(background)} assets, missing required 0')
