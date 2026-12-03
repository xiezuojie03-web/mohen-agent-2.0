import { createAppTransaction } from './app-transaction.mjs';

const MISSING_PHYSICAL_FIELDS = Object.freeze([
  'method_ref',
  'valid_extent',
  'control_basis',
  'spatial_reference',
  'epistemic_status',
  'rights_and_qualification_refs',
  'claim_provenance',
]);

function parsePayload(value) {
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return null; }
  }
  return value && typeof value === 'object' ? value : null;
}

/**
 * Preserve the distinction between textual location descriptions, spatial-relation
 * claims and actual geometry. No geometry is considered renderable by this service:
 * no spatial validation/reconstruction engine or qualifying control evidence is
 * currently attested by the physical data contract.
 */
export function classifyHistoricalSpaceEvidence(item) {
  const claim = item?.claim && typeof item.claim === 'object' ? item.claim : {};
  const entity = item?.entity && typeof item.entity === 'object' ? item.entity : {};
  const evidence = Array.isArray(item?.evidence) ? item.evidence : [];
  const geometryClaim = claim.geometryClaim ?? null;
  const spatialScope = entity.textualSpatialScope ?? null;
  const hasTextualPosition = Boolean(
    spatialScope &&
    typeof spatialScope === 'object' &&
    Object.prototype.hasOwnProperty.call(spatialScope, 'textual_position'),
  );

  return {
    claim: {
      ...claim,
      epistemicStatus: claim.epistemicStatus ?? 'NOT_RECORDED',
      geometryStatus: geometryClaim === null ? 'NO_GEOMETRY_CLAIM' : 'UNVERIFIED_CLAIM_ONLY',
      geometryRenderable: false,
      spatialRelationStatus: claim.spatialRelation == null
        ? 'NOT_RECORDED'
        : 'RELATION_ONLY_NOT_GEOMETRY',
      missingPhysicalFields: [...MISSING_PHYSICAL_FIELDS],
    },
    entity: {
      ...entity,
      spatialScopeKind: hasTextualPosition ? 'TEXTUAL_POSITION_ONLY' : 'NOT_RECORDED',
    },
    evidence: evidence.map((item) => ({
      ...item,
      sourceVersionStatus: item.sourceVersionId ? 'VERSION_PINNED' : 'VERSION_NOT_PINNED',
      spatialApplicabilityStatus: item.spatialApplicability == null
        ? 'MISSING'
        : 'RECORDED_NOT_VALIDATED',
      rightsStatus: 'RAW_RIGHTS_METADATA_NOT_EVALUATED',
      qualificationStatus: 'NOT_VERIFIED',
    })),
  };
}

export function summarizeHistoricalSpaceEvidence(value) {
  const payload = parsePayload(value) ?? {};
  const rawClaims = Array.isArray(payload.claims) ? payload.claims : [];
  const claims = rawClaims.map(classifyHistoricalSpaceEvidence);
  const coverage = payload.coverage && typeof payload.coverage === 'object'
    ? payload.coverage
    : {};
  const gaps = [];

  if (claims.length === 0) gaps.push('NO_HISTORICAL_SPACE_CLAIMS');
  if (Number(coverage.spatiallyApplicableEvidenceCount ?? 0) === 0) {
    gaps.push('NO_SPATIALLY_APPLICABLE_EVIDENCE');
  }
  if (coverage.postgisInstalled !== true) gaps.push('POSTGIS_NOT_INSTALLED');
  gaps.push('GEOMETRY_VALIDATION_AND_RECONSTRUCTION_NOT_IMPLEMENTED');

  return {
    status: claims.length === 0 ? 'NO_SPATIAL_CLAIMS' : 'CLAIMS_PRESENT_UNVERIFIED',
    available: claims.length > 0,
    coverage,
    gaps,
    geometryValidationStatus: 'NOT_IMPLEMENTED',
    mapProjectionStatus: 'NOT_IMPLEMENTED',
    claims,
  };
}

/** Read-only EXP spatial evidence service using the verified app-runtime principal. */
export function createHistoricalSpaceEvidenceRepository(pool) {
  const transaction = createAppTransaction(pool, 'HISTORICAL_SPACE_SESSION_REQUIRED');

  return {
    async list(sessionToken, topic = null) {
      return transaction(sessionToken, async (client) => {
        const { rows } = await client.query(
          'select world.read_historical_space_evidence($1) as payload',
          [typeof topic === 'string' && topic.trim() ? topic.trim().slice(0, 120) : null],
        );
        if (rows.length !== 1) throw new Error('HISTORICAL_SPACE_EVIDENCE_RESPONSE_INVALID');
        return summarizeHistoricalSpaceEvidence(rows[0].payload);
      });
    },
  };
}
