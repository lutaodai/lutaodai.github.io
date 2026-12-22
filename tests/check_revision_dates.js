'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const {execFileSync} = require('child_process');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-dates-'));
const git = args => execFileSync('git', args, {cwd:dir, encoding:'utf8'}).trim();
try {
  git(['init', '-q']);
  fs.writeFileSync(path.join(dir, 'post.md'), 'Initial text');
  git(['add', 'post.md']);
  git(['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'Initial article']);
  let filter;
  vm.runInNewContext(fs.readFileSync('scripts/revision-dates.js', 'utf8'), {
    require, hexo:{base_dir:dir, extend:{filter:{register:(_, fn) => {filter = fn;}}}, log:{warn:msg => {throw new Error(msg);}}}
  });
  const date = new Date('2020-01-01T00:00:00Z');
  const post = {date, updated:date, full_source:path.join(dir,'post.md'), source:'post.md'};
  assert.strictEqual(filter({...post}).updated, date, 'Existing article must retain explicit date');
  const tracked = filter({...post, revision_tracking:'git'});
  assert.strictEqual(+tracked.updated, +new Date(git(['log','-1','--format=%cI'])));
  const unrelatedBefore = +tracked.updated;
  fs.writeFileSync(path.join(dir, 'theme.css'), 'body{}');
  git(['add', 'theme.css']);
  git(['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'Theme change']);
  assert.strictEqual(+filter({...post, revision_tracking:'git'}).updated, unrelatedBefore);
  fs.writeFileSync(path.join(dir, 'post.md'), 'Revised text');
  git(['add','post.md']);
  execFileSync('git', ['-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','Revise article'], {cwd:dir,env:{...process.env,GIT_COMMITTER_DATE:'2030-02-03T04:05:06Z',GIT_AUTHOR_DATE:'2030-02-03T04:05:06Z'}});
  assert.strictEqual(+filter({...post, revision_tracking:'git'}).updated, +new Date('2030-02-03T04:05:06Z'));
  console.log('Revision dates: existing posts fixed; new posts follow article commits, not theme changes.');
} finally { fs.rmdirSync(dir, {recursive:true}); }
