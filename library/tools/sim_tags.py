# rewrites the simulation <script> tags in index.html from the files in sims/
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
p = os.path.join(ROOT, 'index.html'); s = open(p).read()
tags = ''.join(f'<script src="sims/{f}"></script>\n' for f in sorted(os.listdir(os.path.join(ROOT, 'sims'))) if f.endswith('.js'))
s = re.sub(r'(<script src="sims/[^"]+"></script>\n)+', tags, s)
open(p, 'w').write(s); print(tags.count('<script'), 'simulations')
