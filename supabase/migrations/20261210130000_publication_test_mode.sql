-- 20261210130000_publication_test_mode.sql
--
-- Owner 裁决（2026-12-10）：开发阶段以「功能可实现、能体验」为前提；
-- 管理界面必须有运营负责人可操作的发布途径，且签发/发布要能与真实运作区分；
-- 系统真正对外时，统一按真实运作执行。
--
-- 设计（两层，互不冒充）：
--   · 真实发布：现有指针 + 当前有效 G5 资格（independent_gate、内容指纹绑定），不受本迁移影响；
--   · 体验发布：指针标记 test_mode=true。它**不构成专业结论、不满足任何资格判据**，
--     只在应用侧开关 MOHEN_ALLOW_TEST_PUBLICATIONS=true 时由 WATCH/EXP 读取，
--     并在界面上一律标注「体验发布」。对外时关闭该开关即回到严格真实运作。
--
-- 本迁移只增列与索引，不改任何既有行（默认 false，历史指针语义不变）。

alter table publication.published_pointers
  add column if not exists test_mode boolean not null default false;

comment on column publication.published_pointers.test_mode is
  '体验发布标记：true 表示该指针仅供开发/体验期读取，不构成独立 G5 资格、不构成专业结论；对外运作前须全部清除或关闭应用开关。';

create index if not exists published_pointers_test_mode_idx
  on publication.published_pointers (test_mode)
  where test_mode;
