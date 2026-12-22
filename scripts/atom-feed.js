'use strict';
// Generate the existing /atom.xml subscription URL without additional dependencies.
hexo.extend.generator.register('atom-feed', function (locals) {
  const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g,
    ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}[ch]));
  const config = this.config;
  const base = config.url.endsWith('/') ? config.url : config.url + '/';
  const absolute = path => new URL(path, base).href;
  const posts = locals.posts.sort('-date').toArray().filter(post => post.published !== false);
  const limit = config.feed && config.feed.limit;
  const selected = limit > 0 ? posts.slice(0, limit) : posts;
  const iso = date => date.toISOString();
  const updated = selected.length ? new Date(Math.max(...selected.map(p => +(p.updated || p.date)))).toISOString() : '1970-01-01T00:00:00.000Z';
  const entries = selected.map(post => {
    const url = absolute(post.path);
    const summary = this.extend.helper.get('strip_html').call(this, post.excerpt || post.content || '');
    return `<entry><title>${escape(post.title)}</title><id>${escape(url)}</id><link href="${escape(url)}"/><published>${iso(post.date)}</published><updated>${iso(post.updated || post.date)}</updated><summary type="text">${escape(summary)}</summary></entry>`;
  }).join('\n');
  return {path: 'atom.xml', data: `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><title>${escape(config.title)}</title><id>${escape(base)}</id><link href="${escape(base)}"/><link rel="self" type="application/atom+xml" href="${escape(absolute('atom.xml'))}"/><updated>${updated}</updated><author><name>${escape(config.author)}</name></author>${entries}</feed>`};
});
