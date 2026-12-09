import { it } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// STC-06 定点整改（Auth Coverage Gate 红灯）回归：
// 10 条 Personal API 必须有 Route 级鉴权（可信 Session）+ 归属作用域，且不得放宽严格门。
// 依据：B3 §11.7.7.2/§11.7.7.5，MHKA-05 鉴权矩阵；本测试不替代真实 RLS/HTTP 负向链。
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const API = path.join(ROOT, 'apps', 'web', 'app', 'api', 'personal');

const ROUTES = [
  'action-notes/route.ts',
  'action-notes/[noteId]/route.ts',
  'collections/route.ts',
  'collections/[collectionId]/route.ts',
  'collections/[collectionId]/items/route.ts',
  'saves/route.ts',
  'saves/[saveId]/route.ts',
  'tag-assignments/route.ts',
  'tags/route.ts',
  'tags/[tagId]/route.ts',
];

// 资源子路由：URL 必须携带被操作对象 ID，路由必须做 UUID 校验并由仓储做 Owner 作用域解析。
const RESOURCE_ROUTES = ROUTES.filter((route) => route.includes('['));

function source(rel) {
  return fs.readFileSync(path.join(API, rel), 'utf8');
}

it('10 条 Personal Route 均在 Route 级解析可信 Session 并拒绝匿名', () => {
  for (const rel of ROUTES) {
    const src = source(rel);
    assert.match(src, /import \{ getSession \} from "[./]+lib\/session"/, `${rel} 必须直接解析可信 Session`);
    assert.match(src, /const session = await getSession\(\);/, `${rel} 必须在 handler 内解析 Session`);
    assert.match(src, /if \(!session\) return personalFail\("AUTH_REQUIRED"\);/, `${rel} 匿名必须 401`);
    assert.match(src, /const token = personalTokenOf\(session\);/, `${rel} 令牌只能由服务端 Session 签发`);
    assert.doesNotMatch(src, /personalSessionToken/, `${rel} 不得回退到旧的非显式鉴权入口`);
  }
});

it('Personal 写入口不接受客户端提交的 Owner（PDM-03）', () => {
  for (const rel of ROUTES) {
    const src = source(rel);
    const writes = /export async function (POST|PUT|PATCH|DELETE)/.test(src);
    if (!writes) continue;
    assert.match(src, /hasOwnerOverride/, `${rel} 写入口必须拒绝请求体中的 principal_id/owner_user_id`);
  }
});

it('资源子路由校验对象 ID 且归属由 Owner 作用域仓储解析', () => {
  const repository = fs.readFileSync(
    path.join(ROOT, 'packages', 'data-access', 'src', 'personal-objects-repository.mjs'),
    'utf8',
  );
  for (const rel of RESOURCE_ROUTES) {
    const src = source(rel);
    assert.match(src, /UUID_RE\.test\(/, `${rel} 必须校验路径对象 ID`);
    assert.match(src, /RESOURCE_NOT_FOUND/, `${rel} 必须对非法/未授权对象返回 404`);
  }
  // 仓储侧归属解析：所有写语句与归属探针都必须带 Principal 作用域，不依赖 RLS 缺省。
  assert.match(repository, /and principal_id = identity\.current_app_principal_id\(\)/);
  assert.match(repository, /select 1 from personal\.personal_saves where save_id = \$1::uuid/);
  assert.match(repository, /select 1 from personal\.personal_collections where collection_id = \$1::uuid/);
  assert.match(repository, /select 1 from personal\.personal_action_notes where note_id = \$1::uuid/);
  assert.match(repository, /select 1 from personal\.personal_tags where tag_id = \$1::uuid/);
});

it('Auth Coverage 严格门在本仓库通过（不得放宽断言）', () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mohen-auth-')), 'matrix.csv');
  const stdout = execFileSync(
    process.execPath,
    [path.join(ROOT, 'scripts', 'check-auth-coverage.mjs'), '--strict', '--out', out],
    { cwd: ROOT, encoding: 'utf8' },
  );
  assert.match(stdout, /missing_route_auth=0/);
  assert.match(stdout, /auth_only_no_owner=0/);
  const csv = fs.readFileSync(out, 'utf8');
  for (const rel of ROUTES) {
    const route = '/api/personal/' + rel.replace(/\/route\.ts$/, '');
    assert.match(csv, new RegExp(`,protected,yes,n/a,OK`), `${route} 必须判定为 OK`);
  }
});
