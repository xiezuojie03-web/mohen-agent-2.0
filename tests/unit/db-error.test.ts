// 数据库错误 → 一句可读原因的翻译（不得把 psql 命令、临时路径、驱动栈丢给运营）。
// 也不得把「读不到」翻译成「空数据」。
import { describe, expect, it } from "vitest";
import { explainDbError } from "../../apps/web/lib/db-error";

describe("explainDbError", () => {
  it("缺表／缺 schema 说明是迁移未应用", () => {
    const msg = explainDbError(new Error('错误:  关系 "supabase_migrations.schema_migrations" 不存在'));
    expect(msg).toContain("迁移");
    expect(msg).not.toContain("psql");
  });

  it("权限不足说明是最小权限角色看不到", () => {
    const msg = explainDbError(new Error("错误:  对模式 source 权限不够"));
    expect(msg).toContain("权限");
  });

  it("英文驱动的 permission denied 同样识别", () => {
    expect(explainDbError(new Error('ERROR: permission denied for schema source'))).toContain("权限");
  });

  it("连接失败说明连接不可用，不冒充空数据", () => {
    const msg = explainDbError(new Error("connect ECONNREFUSED 127.0.0.1:5432"));
    expect(msg).toContain("连接");
    expect(msg).not.toContain("为空");
  });

  it("认不出的错误只留首行并限长，不把整条命令行打出去", () => {
    const long = `Command failed: D:\\MoHen\\tools\\PostgreSQL\\18\\bin\\psql.exe -h 127.0.0.1 -f C:\\Temp\\x.sql\nsecond line`;
    const msg = explainDbError(new Error(long));
    expect(msg).not.toContain("\n");
    expect(msg.length).toBeLessThanOrEqual(150);
  });
});
