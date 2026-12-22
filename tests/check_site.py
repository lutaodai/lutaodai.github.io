from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET

root = Path('public')
slugs = ['2021-11-18-integrated-gradients', '2021-12-25-attn-interpretability-debate',
         '2022-01-15-gnn-ehr', '2022-03-20-query2box',
         '2022-05-03-minimalistic-intro-einsum', '2024-08-11-softmax-cross-entropy-loss']
for slug in slugs + ['archives', 'categories', 'tags', 'about']:
    assert (root / slug / 'index.html').is_file(), f'Missing route: {slug}'
assert 'academic-home' in (root / 'index.html').read_text()
ns = {'a': 'http://www.w3.org/2005/Atom'}
feed = ET.parse(root / 'atom.xml')
entries = feed.findall('a:entry', ns)
ids = [entry.findtext('a:id', namespaces=ns) for entry in entries]
assert len(ids) == len(set(ids)), 'Duplicate feed IDs'
for slug in slugs:
    assert f'https://lutaodai.github.io/{slug}/' in ids, f'Missing feed article: {slug}'
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])
for page in root.rglob('*.html'):
    html = page.read_text()
    assert 'data-mjx-error' not in html and '<mjx-merror' not in html, f'Math error: {page}'
    parser = Links()
    parser.feed(html)
    for link in parser.links:
        url = urlsplit(link)
        if url.scheme or url.netloc or not url.path:
            continue
        target = root / unquote(url.path.lstrip('/')) if url.path.startswith('/') else page.parent / unquote(url.path)
        assert target.exists(), f'Broken local link in {page}: {link}'
print('Original URLs, homepage, navigation, feed, local links and math rendering passed.')
