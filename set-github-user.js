#!/usr/bin/env node
/**
 * 更换 GitHub 用户名（当前已配置为 ljw1234100）。
 * 用法：node site/set-github-user.js <新用户名>
 */
const fs = require('fs');
const path = require('path');

const user = process.argv[2];
if (!user || /[^A-Za-z0-9-]/.test(user)) {
  console.error('用法：node site/set-github-user.js <GitHub用户名>');
  console.error('用户名只能包含字母、数字和连字符');
  process.exit(1);
}

const root = path.join(__dirname, '..');
const files = ['package.json', 'site/feedback.html', 'site/install.html'];
let changed = 0;
for (const rel of files) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  const re = /(github\.com\/)[A-Za-z0-9-]+(\/scout-browser)/g;
  if (!re.test(s)) continue;
  s = s.replace(re, '$1' + user + '$2');
  if (rel === 'package.json') s = s.replace(/("owner":\s*")[A-Za-z0-9-]+(")/, '$1' + user + '$2');
  fs.writeFileSync(p, s);
  console.log('✓ ' + rel);
  changed++;
}
console.log('\n已更新 ' + changed + ' 个文件的用户名为 ' + user);
