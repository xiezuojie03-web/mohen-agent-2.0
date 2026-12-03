BEGIN;
-- H2: make all coverage counters describe the same topic-filtered claim set.
-- Evidence and textual entities outside the returned claims must not inflate this response.
CREATE OR REPLACE FUNCTION world.read_historical_space_evidence(p_topic text DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
  WITH filtered_claims AS (
    SELECT
      h.historical_space_claim_id,
      h.subject_entity_id,
      h.claim_type,
      h.geometry_claim,
      h.spatial_relation,
      h.time_scope,
      h.precision,
      h.uncertainty,
      h.expression_rule,
      h.maturity,
      h.created_at,
      e.canonical_label,
      e.entity_type,
      e.temporal_scope AS entity_temporal_scope,
      e.spatial_scope AS entity_spatial_scope,
      e.aliases
    FROM world.historical_space_claims h
    LEFT JOIN world.entities e ON e.entity_id = h.subject_entity_id
    WHERE
      p_topic IS NULL
      OR btrim(p_topic) = ''
      OR e.canonical_label ILIKE '%' || p_topic || '%'
      OR EXISTS (
        SELECT 1
          FROM unnest(coalesce(e.aliases, ARRAY[]::text[])) AS aliases(alias)
         WHERE alias ILIKE '%' || p_topic || '%'
      )
  ),
  claim_payloads AS (
    SELECT
      h.created_at,
      jsonb_build_object(
        'claim', jsonb_build_object(
          'id', h.historical_space_claim_id,
          'subjectEntityId', h.subject_entity_id,
          'claimType', h.claim_type,
          'geometryClaim', h.geometry_claim,
          'spatialRelation', h.spatial_relation,
          'timeScope', h.time_scope,
          'precision', h.precision,
          'uncertainty', h.uncertainty,
          'expressionRule', h.expression_rule,
          'maturity', h.maturity::text,
          'methodRef', NULL,
          'validExtent', NULL,
          'controlBasis', NULL,
          'spatialReference', NULL,
          'epistemicStatus', 'NOT_RECORDED',
          'rightsAndQualificationRefs', NULL,
          'geometryRenderable', false,
          'missingPhysicalFields', jsonb_build_array(
            'method_ref',
            'valid_extent',
            'control_basis',
            'spatial_reference',
            'epistemic_status',
            'rights_and_qualification_refs',
            'claim_provenance'
          )
        ),
        'entity', jsonb_build_object(
          'id', h.subject_entity_id,
          'label', h.canonical_label,
          'type', h.entity_type,
          'temporalScope', h.entity_temporal_scope,
          'textualSpatialScope', h.entity_spatial_scope,
          'spatialScopeKind',
            CASE
              WHEN h.entity_spatial_scope ? 'textual_position' THEN 'TEXTUAL_POSITION_ONLY'
              ELSE 'NOT_RECORDED'
            END
        ),
        'evidence', coalesce((
          SELECT jsonb_agg(
            jsonb_build_object(
              'evidenceId', me.evidence_id,
              'supportType', l.support_type,
              'note', l.note,
              'sourceId', me.source_id,
              'sourceTitle', s.title,
              'sourceUriOrCatalogNo', s.source_uri_or_catalog_no,
              'originalLocator', s.original_locator,
              'sourceRights', s.rights,
              'rightsByAction', s.rights_by_action,
              'rightsEvidence', s.rights_evidence,
              'sourceProvenanceStatus', s.provenance_status,
              'contentAvailability', s.content_availability,
              'sourceVersionId', sv.source_version_id,
              'sourceVersionLabel', sv.version_label,
              'sourceVersionChecksum', sv.checksum_sha256,
              'sourceVersionMetadata', sv.metadata,
              'sourceVersionRightsSnapshot', sv.rights_snapshot,
              'evidenceLocator', me.locator,
              'spatialApplicability', me.spatial_applicability,
              'evidenceUncertainty', me.uncertainty,
              'evidenceMaturity', me.maturity::text,
              'sourceVersionStatus',
                CASE
                  WHEN me.source_version_id IS NULL OR sv.source_version_id IS NULL THEN 'NOT_PINNED'
                  ELSE 'PINNED'
                END,
              'spatialApplicabilityStatus',
                CASE
                  WHEN me.spatial_applicability IS NULL THEN 'MISSING'
                  ELSE 'RECORDED_NOT_VALIDATED'
                END,
              'rightsStatus', 'RAW_RIGHTS_METADATA_NOT_EVALUATED',
              'qualificationStatus', 'NOT_VERIFIED'
            )
            ORDER BY me.created_at, me.evidence_id
          )
          FROM world.historical_space_claim_evidence l
          JOIN evidence.material_evidence me ON me.evidence_id = l.evidence_id
          LEFT JOIN source.sources s ON s.source_id = me.source_id
          LEFT JOIN source.source_versions sv
            ON sv.source_version_id = me.source_version_id
           AND sv.source_id = me.source_id
          WHERE l.claim_id = h.historical_space_claim_id
        ), '[]'::jsonb)
      ) AS payload
    FROM filtered_claims h
  )
  SELECT jsonb_build_object(
    'coverage', jsonb_build_object(
      'claimCount', (SELECT count(*) FROM filtered_claims),
      'evidenceLinkCount', (
        SELECT count(*)
          FROM world.historical_space_claim_evidence l
          JOIN filtered_claims h ON h.historical_space_claim_id = l.claim_id
      ),
      'geometryClaimCount', (
        SELECT count(*) FROM filtered_claims WHERE geometry_claim IS NOT NULL
      ),
      'spatiallyApplicableEvidenceCount', (
        SELECT count(DISTINCT me.evidence_id)
          FROM world.historical_space_claim_evidence l
          JOIN filtered_claims h ON h.historical_space_claim_id = l.claim_id
          JOIN evidence.material_evidence me ON me.evidence_id = l.evidence_id
         WHERE me.spatial_applicability IS NOT NULL
      ),
      'textualSpatialEntityCount', (
        SELECT count(DISTINCT e.entity_id)
          FROM world.entities e
          JOIN filtered_claims h ON h.subject_entity_id = e.entity_id
         WHERE e.spatial_scope ? 'textual_position'
           AND coalesce(e.spatial_scope ->> 'textual_position', '') <> ''
      ),
      'postgisInstalled', EXISTS (
        SELECT 1 FROM pg_catalog.pg_extension WHERE extname = 'postgis'
      )
    ),
    'claims', coalesce((
      SELECT jsonb_agg(payload ORDER BY created_at DESC)
        FROM claim_payloads
    ), '[]'::jsonb)
  );
$function$;

REVOKE ALL ON FUNCTION world.read_historical_space_evidence(text)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA world TO mohen_app_runtime;
GRANT EXECUTE ON FUNCTION world.read_historical_space_evidence(text)
  TO mohen_app_runtime;
COMMENT ON FUNCTION world.read_historical_space_evidence(text) IS
  'Read-only EXP service projection. Coverage counts are scoped to the returned claims; textual spatial scope, spatial relations and unverified geometry claims remain distinct; missing evidence and metadata are reported, never inferred.';
COMMIT;
