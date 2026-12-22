import { describe, expect, it } from "vitest";
import {
  projectWatchPublicContent,
  projectWatchPublicStudioBeats,
  readerProvenanceRef,
  scrubEmbeddedProvenance,
} from "../../apps/web/lib/watch-public-projection";
import { studioContentForWatch } from "../../apps/web/lib/watch-studio-content";

// STC-05 联 STC-03 / Batch-16 / REMEDIATION §3：匿名 WATCH 不得暴露内部文件名与标识。
// 公开投影只交付面向读者的文字：章节、旁白、画面说明、清洗后的出处与已核权利媒体。

describe("readerProvenanceRef（出处清洗）", () => {
  it("剔除命名空间标识、UUID 与修订串，保留面向读者的来源文字", () => {
    expect(readerProvenanceRef("光绪《青浦县志》 · entity:123e4567-e89b-42d3-a456-426614174000@rev-3"))
      .toBe("光绪《青浦县志》");
    expect(readerProvenanceRef("松江府志 · read_unit:e065f45a · projection:songjiang_grade"))
      .toBe("松江府志");
    expect(readerProvenanceRef("来源A，第3页")).toBe("来源A，第3页");
    expect(readerProvenanceRef("LOC 2011589777 / 2007628710")).toBe("LOC 2011589777 · 2007628710");
  });

  it("内部原件文件名、读单元/证据标签与纯机器串不冒充成品出处", () => {
    expect(readerProvenanceRef("私有原件证据候选 · original-1 / read unit r1 / evidence e1")).toBeNull();
    expect(readerProvenanceRef("正文事实。（出处：私有原件证据候选 · original-1 / read unit r1 / evidence e1）")).toBeNull();
    expect(readerProvenanceRef("金泽镇志扫描件.pdf")).toBeNull();
    expect(readerProvenanceRef("read_unit:e065f45a")).toBeNull();
    expect(readerProvenanceRef("projection:songjiang_grade")).toBeNull();
    expect(readerProvenanceRef("Private original 123e4567-e89b-42d3-a456-426614174000 / read unit r1")).toBeNull();
    expect(readerProvenanceRef("Studio project asset 123e4567-e89b-42d3-a456-426614174000@rev (reading_note)")).toBeNull();
    expect(readerProvenanceRef("L1阅读定位 · 松江府志残页_01.jpg")).toBeNull();
  });

  it("事实串（含出处）只保留清洗后的出处部分", () => {
    expect(readerProvenanceRef("正文事实。（出处：光绪《青浦县志》 · evidence:123e4567-e89b-42d3-a456-426614174000）"))
      .toBe("光绪《青浦县志》");
  });
});

describe("projectWatchPublicContent（公开内容白名单）", () => {
  const raw = JSON.stringify({
    frames: [{ kind: "quote", location: "卷十一", material_refs: ["read_unit:e065f45a", "evidence:abc"] }],
    narrative_arc: { opening: "内部结构" },
    rights_acknowledged: true,
    beats: [
      {
        title: "第一章",
        narration: "旁白",
        visual: "画面",
        directorTimecodeMs: 0,
        provenanceRefs: [
          "松江府志 · read_unit:e065f45a",
          "私有原件证据候选 · original-1 / read unit r1 / evidence e1",
          "松江府志 · read_unit:e065f45a",
        ],
        internal_only: "不应出现",
      },
    ],
    media: [
      {
        asset_id: "123e4567-e89b-42d3-a456-426614174000",
        kind: "image",
        title: "书影",
        license: "CC0",
        rights_status: "cleared",
        src: "/api/works/media/123e4567-e89b-42d3-a456-426614174000",
        caption: "原页",
        provenance: { work_title: "松江府志", edition: "清康熙", storage_key: "private/originals/x.pdf", page_no: 3 },
      },
    ],
  });

  it("只输出读者字段，不泄露内部标识、内部键与文件名", () => {
    const text = projectWatchPublicContent(raw);
    const parsed = JSON.parse(text) as {
      frames?: unknown;
      narrative_arc?: unknown;
      rights_acknowledged?: unknown;
      beats: Array<Record<string, unknown>>;
      media: Array<Record<string, unknown>>;
    };
    expect(parsed.frames).toBeUndefined();
    expect(parsed.narrative_arc).toBeUndefined();
    expect(parsed.rights_acknowledged).toBeUndefined();
    expect(parsed.beats[0]).toEqual({
      title: "第一章",
      narration: "旁白",
      visual: "画面",
      directorTimecodeMs: 0,
      provenanceRefs: ["松江府志"],
    });
    expect(JSON.stringify(parsed.beats)).not.toMatch(/read_unit|evidence|projection|original-1|\.pdf|storage_key/);
    expect(JSON.stringify(parsed.media[0].provenance)).not.toMatch(/storage_key|private\//);
    expect(parsed.media[0].provenance).toEqual({ work_title: "松江府志", edition: "清康熙", page_no: 3 });
    expect(parsed.media[0]).not.toHaveProperty("storage_key");
  });

  it("清理后无读者可读出处的章节省略 provenanceRefs，而不是显示内部编号", () => {
    const content = JSON.stringify({
      beats: [{ title: "章", narration: "文", provenanceRefs: ["projection:songjiang_grade"] }],
    });
    const parsed = JSON.parse(projectWatchPublicContent(content)) as { beats: Array<Record<string, unknown>> };
    expect(parsed.beats[0]).toEqual({ title: "章", narration: "文" });
  });

  it("非 JSON / 非对象内容按空公开内容返回，不透传未知结构", () => {
    expect(projectWatchPublicContent("PRIVATE_BODY")).toBe("{}");
    expect(projectWatchPublicContent("[1,2,3]")).toBe("{}");
    expect(projectWatchPublicContent("")).toBe("{}");
  });

  it("studio frames 映射后的公开内容不含 material_refs，出处为面向读者的著录位置与版本", () => {
    const frames = JSON.stringify({
      frames: [
        { kind: "quote", location: "卷十一田赋门低田科则条", time_scope: "清康熙刻本", material_refs: ["read_unit:e065f45a"] },
      ],
    });
    const beats = JSON.stringify([{ kind: "quote", content: "低田均科正耗平米三斗六升五合", duration_ms: 30000 }]);
    const mapped = studioContentForWatch(frames, beats);
    const projected = projectWatchPublicContent(mapped);
    expect(projected).not.toMatch(/read_unit|frames|material_refs/);
    const parsed = JSON.parse(projected) as { beats: Array<{ provenanceRefs?: string[] }> };
    expect(parsed.beats[0].provenanceRefs).toEqual(["卷十一田赋门低田科则条（清康熙刻本）"]);
  });

  // STC-06 2026-12-22：生产复验发现 /api/public/works 目录/详情把 studio_beats 原文
  // 与正文内嵌「（出处：…）」内部著录原样透传；以下锁定修复后的公开投影口径。
  it("正文内嵌内部出处置录被清除，读者可读出处保留清洗后文本", () => {
    expect(
      scrubEmbeddedProvenance("金泽镇位于县境西南部。（出处：私有原件证据候选 · shl-dmz-b6f030537b16.json.txt · Private original 9319780f-c4d4-4db4-85e4-3c8626eb11e9 / read unit b2dfc424-5ad5-4dc0-3af5-e6d66513fb24 / evidence 07）")
    ).toBe("金泽镇位于县境西南部。");
    expect(scrubEmbeddedProvenance("低田均科。（出处：光绪《青浦县志》 · evidence:123e4567-e89b-42d3-a456-426614174000）"))
      .toBe("低田均科。（出处：光绪《青浦县志》）");
    expect(scrubEmbeddedProvenance("普通旁白，无内部标识。")).toBe("普通旁白，无内部标识。");
  });

  it("studio_beats 经白名单投影：内部键/内部标识清零，仅保留读者字段", () => {
    const rawStudioBeats = JSON.stringify([
      {
        title: "先把四条钉牢",
        visual: "航拍画面",
        narration: "金泽镇位于县境西南部。（出处：Private original 9319780f-c4d4-4db4-85e4-3c8626eb11e9 / read unit b2dfc424-5ad5-4dc0-3af5-e6d66513fb24）",
        provenanceRefs: [
          "私有原件证据候选 · shl-dmz-b6f030537b16.json.txt · Private original 9319780f-c4d4-4db4-85e4-3c8626eb11e9 / read unit b2dfc424-5ad5-4dc0-3af5-e6d66513fb24",
          "Studio project asset 8b4606ae-bf7c-441a-862f-578535de9885@7f0a1",
          "光绪《青浦县志》 · read_unit:e065f45a",
        ],
        directorTimecodeMs: 0,
        internal_only: "不应出现",
      },
    ]);
    const projected = projectWatchPublicStudioBeats(rawStudioBeats);
    expect(projected).not.toBeNull();
    expect(projected).not.toMatch(/Private original|read unit|read_unit|Studio project asset|\.json\.txt|\.pdf|[0-9a-f]{8}-[0-9a-f]{4}-/i);
    const parsed = JSON.parse(projected as string) as Array<Record<string, unknown>>;
    expect(parsed[0]).toEqual({
      title: "先把四条钉牢",
      visual: "航拍画面",
      narration: "金泽镇位于县境西南部。",
      directorTimecodeMs: 0,
      provenanceRefs: ["光绪《青浦县志》"],
    });
    expect(projectWatchPublicStudioBeats(null)).toBeNull();
    expect(projectWatchPublicStudioBeats("not-json")).toBeNull();
  });
});
