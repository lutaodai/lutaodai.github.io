from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
from datetime import datetime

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

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta, self.images, self.canonicals = {}, [], []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta':
            self.meta[attrs.get('name', attrs.get('property'))] = attrs.get('content')
        if tag == 'img':
            self.images.append(attrs)
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href'))
for slug in slugs:
    html = (root / slug / 'index.html').read_text()
    data = Metadata()
    data.feed(html)
    assert data.meta['description'] and data.meta['og:description'] == data.meta['description']
    assert data.canonicals == [f'https://lutaodai.github.io/{slug}/']
    assert data.meta['article:published_time'] == data.meta['article:modified_time'], slug
    assert 'Published <time' in html and 'Revised <time' in html
    assert all('alt' in img for img in data.images), f'Missing image alternative: {slug}'
    assert '<h1 class="article-title">' in html
for entry in entries:
    published = entry.findtext('a:published', namespaces=ns)
    updated = entry.findtext('a:updated', namespaces=ns)
    entry_id = entry.findtext('a:id', namespaces=ns)
    if entry_id in {f'https://lutaodai.github.io/{slug}/' for slug in slugs}:
        assert published == updated, f'Legacy revision date changed: {entry_id}'
    else:
        assert datetime.fromisoformat(updated.replace('Z', '+00:00')) >= datetime.fromisoformat(published.replace('Z', '+00:00')), f'Revision predates publication: {entry_id}'
assert (root / 'categories/DL-Fundations/index.html').is_file()
home = (root / 'index.html').read_text()
assert 'selected-writing' not in home and 'Skip to content' in home
assert '<h1 id="profile-name" class="eyebrow">Research notes &amp; technical writing</h1>' in home
assert 'A Minimalistic Introduction' in home and 'An Minimalistic Introduction' not in home
print('Article metadata, fixed existing revision dates, image alternatives and legacy category URL passed.')
