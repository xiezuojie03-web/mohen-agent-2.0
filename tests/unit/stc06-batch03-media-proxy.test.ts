import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  works: vi.fn(),
  queryRows: vi.fn(),
  readVerified: vi.fn(),
  createPrivateOriginalStorage: vi.fn(),
  createLocalPrivateOriginalStorage: vi.fn(),
}));

vi.mock("../../apps/web/lib/publication", () => ({ listWatchEligible: mocks.works }));
vi.mock("@mohen/data-access", () => ({
  queryRows: mocks.queryRows,
  createPrivateOriginalStorage: mocks.createPrivateOriginalStorage,
  createLocalPrivateOriginalStorage: mocks.createLocalPrivateOriginalStorage,
}));

import { GET } from "../../apps/web/app/api/works/media/[assetId]/route";

const ASSET = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const OTHER_ASSET = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const WORK = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const OWNER = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const OTHER_OWNER = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const PROJECT = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const OTHER_PROJECT = "11111111-1111-4111-8111-111111111111";
const ORIGINAL_SHA = "a".repeat(64);
const ORIGINAL = Buffer.from([1, 2, 3, 4]);
const STORAGE_KEY = `${PROJECT}/${ASSET}.bin`;

const defaults = () => ({
  asset: {
    asset_sha256: ORIGINAL_SHA,
    asset_status: "verified",
    display_right: "allowed",
    original_sha256: ORIGINAL_SHA,
    byte_size: ORIGINAL.length,
    content_type: "image/jpeg",
    original_state: "STORED_VERIFIED",
    storage_key: STORAGE_KEY,
    original_owner: OWNER,
    original_project: PROJECT,
  },
  works: [{ work_id: WORK, content: JSON.stringify({ media: [{ asset_id: ASSET }] }) }],
  owner: { owner_user_id: OWNER, project_id: PROJECT },
});

function setup(overrides: Partial<ReturnType<typeof defaults>> = {}) {
  const state = { ...defaults(), ...overrides };
  mocks.works.mockResolvedValue(state.works);
  mocks.readVerified.mockResolvedValue(ORIGINAL);
  mocks.createPrivateOriginalStorage.mockReturnValue({ readVerified: mocks.readVerified });
  mocks.createLocalPrivateOriginalStorage.mockReturnValue({ readVerified: mocks.readVerified });
  mocks.queryRows.mockImplementation(async (sql: string) => {
    if (sql.includes("from public.assets")) return [state.asset];
    if (sql.includes("from publication.works")) return [state.owner];
    return [];
  });
  return state;
}

const context = (assetId = ASSET) => ({ params: Promise.resolve({ assetId }) });

beforeEach(() => {
  vi.resetAllMocks();
  delete process.env.MOHEN_PRIVATE_ORIGINAL_LOCAL_FS;
});

describe("STC-06 Batch-03 WP-G7-04 media proxy fail-closed boundary", () => {
  it("serves a verified referenced original only for the same owner/project with safe headers", async () => {
    setup();
    const response = await GET(new Request("https://test.invalid"), context());
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(response.headers.get("content-length")).toBe(String(ORIGINAL.length));
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("content-security-policy")).toBe("default-src 'none'");
    expect(Buffer.from(await response.arrayBuffer())).toEqual(ORIGINAL);
    expect(mocks.readVerified).toHaveBeenCalledWith(STORAGE_KEY, ORIGINAL_SHA, ORIGINAL.length);
  });

  it("re-reads rights on every request and refuses immediately after display right is revoked", async () => {
    const state = setup();
    expect((await GET(new Request("https://test.invalid"), context())).status).toBe(200);
    state.asset.display_right = "denied";
    const revoked = await GET(new Request("https://test.invalid"), context());
    expect(revoked.status).toBe(404);
    expect(revoked.headers.get("cache-control")).toBe("no-store");
    expect(revoked.headers.get("x-content-type-options")).toBe("nosniff");
    expect(mocks.readVerified).toHaveBeenCalledTimes(1);
    expect((await new Response(revoked.body).arrayBuffer()).byteLength).toBe(0);
  });

  it("fails closed for missing objects and corrupted/mismatched bytes", async () => {
    setup();
    mocks.readVerified.mockRejectedValueOnce(new Error("ORIGINAL_NOT_FOUND"));
    const missing = await GET(new Request("https://test.invalid"), context());
    expect(missing.status).toBe(404);
    expect(missing.headers.get("cache-control")).toBe("no-store");

    mocks.readVerified.mockRejectedValueOnce(new Error("ORIGINAL_INTEGRITY_FAILED"));
    const corrupted = await GET(new Request("https://test.invalid"), context());
    expect(corrupted.status).toBe(404);
    expect(corrupted.headers.get("cache-control")).toBe("no-store");

    const state = setup();
    state.asset.original_sha256 = "b".repeat(64);
    mocks.readVerified.mockClear();
    const hashMismatch = await GET(new Request("https://test.invalid"), context());
    expect(hashMismatch.status).toBe(404);
    expect(mocks.readVerified).not.toHaveBeenCalled();
  });

  it("refuses foreign-owner and foreign-project references before reading bytes", async () => {
    setup({ owner: { owner_user_id: OTHER_OWNER, project_id: PROJECT } });
    expect((await GET(new Request("https://test.invalid"), context())).status).toBe(404);
    expect(mocks.readVerified).not.toHaveBeenCalled();

    setup({ owner: { owner_user_id: OWNER, project_id: OTHER_PROJECT } });
    expect((await GET(new Request("https://test.invalid"), context())).status).toBe(404);
    expect(mocks.readVerified).not.toHaveBeenCalled();
  });

  it("does not serve a different crop/derivative revision hash from the original image bytes", async () => {
    const state = setup();
    state.asset.asset_sha256 = "c".repeat(64);
    const cropVariant = await GET(new Request("https://test.invalid"), context());
    expect(cropVariant.status).toBe(404);
    expect(mocks.readVerified).not.toHaveBeenCalled();

    setup();
    const unreferencedVariant = await GET(new Request("https://test.invalid"), context(OTHER_ASSET));
    expect(unreferencedVariant.status).toBe(404);
    expect(mocks.readVerified).not.toHaveBeenCalled();
  });

  it("rejects malformed ids without touching authorization or storage", async () => {
    setup();
    expect((await GET(new Request("https://test.invalid"), context("not-a-uuid"))).status).toBe(404);
    expect(mocks.works).not.toHaveBeenCalled();
    expect(mocks.queryRows).not.toHaveBeenCalled();
    expect(mocks.readVerified).not.toHaveBeenCalled();
  });
});
