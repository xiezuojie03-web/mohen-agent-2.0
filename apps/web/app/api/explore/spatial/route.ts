import { NextRequest, NextResponse } from "next/server";
import {
  createHistoricalSpaceEvidenceRepository,
  getNodePgPool,
} from "@mohen/data-access";
import { readProductionRelationSummary } from "../../../../lib/read-model-bridge";
import { signDatabaseSessionToken } from "../../../../lib/auth";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-018 GET — historical space and evidence.
// Textual location descriptions, spatial relations and geometry claims remain separate.
// This endpoint never turns text into coordinates or presents unvalidated JSON as map geometry.
export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, reason: "authentication_required" },
        { status: 401, headers: { "Cache-Control": "private, no-store" } },
      );
    }

    const topic = (req.nextUrl.searchParams.get("topic") ?? "").trim().slice(0, 120);
    const [summary, spatialEvidence] = await Promise.all([
      readProductionRelationSummary(topic || undefined),
      createHistoricalSpaceEvidenceRepository(getNodePgPool()).list(
        signDatabaseSessionToken(session),
        topic || null,
      ),
    ]);

    return NextResponse.json({
      ok: true,
      available: summary.available,
      coverage: {
        entityCount: summary.entities.length,
        relationCount: summary.relations.length,
        storyCount: summary.storyCount,
        timelineEventCount: summary.timeline?.events.length ?? 0,
        visualCount: summary.visuals.length,
        degraded: !summary.available,
      },
      entities: summary.entities,
      timeline: summary.timeline,
      relations: summary.relations,
      visuals: summary.visuals,
      spatialEvidence,
    }, { headers: { "Cache-Control": "private, no-store, max-age=0" } });
  } catch {
    return NextResponse.json(
      { ok: false, reason: "spatial_evidence_service_unavailable" },
      { status: 503, headers: { "Cache-Control": "private, no-store, max-age=0" } },
    );
  }
}
