"""Check shared navigation and local URLs before publishing. Standard library only."""
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import re

ROOT = Path(__file__).resolve().parents[1]
HEADER = re.compile(r'<header class="top"[^>]*>.*?</header>', re.S)
CURRENT = re.compile(r' aria-current="(?:page|true)"')
errors = []


def check(ok, message):
    if not ok:
        errors.append(f"{path}: {message}")


def normalized(header):
    return ' '.join(CURRENT.sub('', re.sub(r' data-course="[^"]*"', '', header)).split())


def asset(text, name):
    return re.findall(r'["\'](/' + re.escape(name) + r'\?v=[^"\']+)["\']', text)


home = (ROOT / 'index.html').read_text()
reference = normalized(HEADER.search(home)[0])
academic = normalized(HEADER.search((ROOT / 'teaching/index.html').read_text())[0])
pages = 0
for file in sorted(ROOT.rglob('index.html')) + [ROOT / 'theme.js']:
    path = file.relative_to(ROOT).as_posix()
    source = file.read_text()
    if path.startswith('drafts/') or ('class="top"' not in source and '/theme.js?' not in source):
        continue
    matches = HEADER.findall(source)
    check(len(matches) == 1, "expected one shared header")
    if not matches:
        continue
    header = matches[0]
    public = path in ('index.html', 'consulting/index.html')
    check(normalized(header) == (reference if public else academic), "inconsistent navigation")
    if public:
        check(not re.search(r'href="/(?!["#]|consulting/)[^"]+', header), "unexpected public destination")
    elif path != 'theme.js':
        check('noindex' in source, "missing search exclusion")
    check(len(CURRENT.findall(header)) == 1, "expected one current destination")
    check(re.search(r'<a class="house" href="/"[^>]*aria-label="Home"></a>', header),
          "Home needs its accessible label without visible text or tooltip")
    for name in ['style.css', 'theme.js', 'direct.css', 'professional.css']:
        if '/' + name + '?' in source and (name != 'theme.js' or public):
            check(asset(source, name) == asset(home, name), f"stale {name} reference")
    if path == 'theme.js':
        continue
    pages += 1
    for link in re.findall(r'\b(?:href|src)="([^"]+)"', source):
        url = urlsplit(urljoin('/' + path, link))
        if url.netloc or url.scheme:
            continue
        target = ROOT / unquote(url.path).lstrip('/')
        if target.is_dir():
            target /= 'index.html'
        check(target.is_file(), f"missing local resource {link}")
        if target.is_file() and target.suffix == '.html' and url.fragment and not url.fragment.startswith('/'):
            check(f'id="{unquote(url.fragment)}"' in target.read_text(), f"missing anchor {link}")

if errors:
    raise SystemExit('\n'.join(errors))
print(f"Checked {pages} pages and classroom navigation.")
