'use strict';
const {execFileSync} = require('child_process');
const path = require('path');
hexo.extend.filter.register('before_post_render', function(data) {
  if (data.revision_tracking !== 'git') return data;
  try {
    const file = path.relative(hexo.base_dir, data.full_source);
    const stamp = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {cwd: hexo.base_dir, encoding: 'utf8'}).trim();
    if (stamp) {
      const revised = new Date(stamp);
      if (!Number.isNaN(+revised) && +revised >= +data.date) data.updated = revised;
    }
  } catch (error) {
    hexo.log.warn('Using explicit revision date: Git history is unavailable for ' + data.source);
  }
  return data;
}, 1);
