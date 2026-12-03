-- H1: NotificationCenter user isolation/lifecycle and EXP historical-space evidence linkage.
-- Additive only. No historical notification backfill and no synthetic spatial evidence/geometry.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'mohen_app_runtime') THEN
    RAISE EXCEPTION 'H1 requires the existing mohen_app_runtime role';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_roles
     WHERE rolname = current_user
       AND rolbypassrls
  ) THEN
    RAISE EXCEPTION 'H1 requires the migration executor to have BYPASSRLS; mohen_app_runtime is not an eligible migration owner';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc WHERE oid = pg_catalog.to_regprocedure('control.current_app_user_id()')) THEN
    RAISE EXCEPTION 'H1 requires control.current_app_user_id()';
  END IF;
  IF (SELECT rolbypassrls FROM pg_catalog.pg_roles WHERE rolname = 'mohen_app_runtime') THEN
    RAISE EXCEPTION 'mohen_app_runtime must not bypass RLS';
  END IF;
  IF EXISTS (
    SELECT 1
      FROM public.notifications n
      LEFT JOIN public.users u ON u.user_id::text = n.user_ref
     WHERE u.user_id IS NULL
  ) THEN
    RAISE EXCEPTION 'H1 will not assign or migrate notifications with an unknown Principal';
  END IF;
END;
$$;

-- H-17: preserve existing user_ref data; prevent future unowned "public" records.
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS event_key text,
  ADD COLUMN IF NOT EXISTS source_type text,
  ADD COLUMN IF NOT EXISTS source_ref text;

ALTER TABLE public.notifications
  ALTER COLUMN user_ref DROP DEFAULT;

CREATE UNIQUE INDEX IF NOT EXISTS notifications_event_key_uq
  ON public.notifications (event_key)
  WHERE event_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS notifications_user_created_idx
  ON public.notifications (user_ref, created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS notifications_user_unread_idx
  ON public.notifications (user_ref, created_at DESC)
  WHERE read = false;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notifications_app_runtime_select ON public.notifications;
DROP POLICY IF EXISTS notifications_app_runtime_update ON public.notifications;

CREATE POLICY notifications_app_runtime_select
  ON public.notifications
  FOR SELECT
  TO mohen_app_runtime
  USING (user_ref = control.current_app_user_id()::text);

CREATE POLICY notifications_app_runtime_update
  ON public.notifications
  FOR UPDATE
  TO mohen_app_runtime
  USING (user_ref = control.current_app_user_id()::text)
  WITH CHECK (user_ref = control.current_app_user_id()::text);

REVOKE ALL PRIVILEGES ON TABLE public.notifications
  FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, UPDATE ON TABLE public.notifications TO mohen_app_runtime;
GRANT EXECUTE ON FUNCTION control.current_app_user_id() TO mohen_app_runtime;

-- The source event is a real immutable execution receipt. The recipient is resolved
-- from the trusted delegation requester and active account table, never from request JSON.
-- Existing receipts are intentionally not backfilled.
CREATE OR REPLACE FUNCTION control.notify_execution_receipt_requester()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_recipient uuid;
BEGIN
  SELECT d.requester
    INTO v_recipient
    FROM studio.delegations d
    JOIN public.users u
      ON u.user_id = d.requester
     AND u.status = 'active'
   WHERE d.delegation_id = NEW.delegation_id;

  IF v_recipient IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (
    user_ref, type, title, body, event_key, source_type, source_ref
  )
  VALUES (
    v_recipient::text,
    'task',
    '委托执行结果已返回',
    '执行状态：' || left(coalesce(NEW.acceptance_state, 'UNKNOWN'), 80),
    'studio.execution_receipt:' || NEW.receipt_id::text,
    'studio.execution_receipt',
    NEW.receipt_id::text
  )
  ON CONFLICT (event_key) WHERE event_key IS NOT NULL DO NOTHING;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION control.notify_execution_receipt_requester()
  FROM PUBLIC, anon, authenticated, service_role, mohen_app_runtime;

DROP TRIGGER IF EXISTS notifications_from_execution_receipt ON studio.execution_receipts;
CREATE TRIGGER notifications_from_execution_receipt
  AFTER INSERT ON studio.execution_receipts
  FOR EACH ROW
  EXECUTE FUNCTION control.notify_execution_receipt_requester();

COMMENT ON FUNCTION control.notify_execution_receipt_requester() IS
  'Creates one user-scoped NotificationCenter event for a new real execution receipt; no historical backfill. SECURITY DEFINER owner is the BYPASSRLS migration executor.';

-- H-18: a claim-to-evidence relation is the minimum missing physical link.
-- Evidence provenance/version/rights remain sourced from evidence.material_evidence and source.*.
CREATE TABLE IF NOT EXISTS world.historical_space_claim_evidence (
  claim_id uuid NOT NULL
    REFERENCES world.historical_space_claims (historical_space_claim_id)
    ON DELETE CASCADE,
  evidence_id uuid NOT NULL
    REFERENCES evidence.material_evidence (evidence_id)
    ON DELETE RESTRICT,
  support_type text NOT NULL DEFAULT 'supports'
    CHECK (support_type IN ('supports', 'contradicts', 'contextualizes')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (claim_id, evidence_id)
);

CREATE INDEX IF NOT EXISTS historical_space_claim_evidence_evidence_idx
  ON world.historical_space_claim_evidence (evidence_id);

ALTER TABLE world.historical_space_claim_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE world.historical_space_claim_evidence FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE world.historical_space_claim_evidence
  FROM PUBLIC, anon, authenticated, service_role, mohen_app_runtime;

-- Read-only, fixed-shape service. The verified app runtime can execute this function,
-- but cannot directly read the underlying world/evidence/source tables.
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
        SELECT count(*) FROM evidence.material_evidence WHERE spatial_applicability IS NOT NULL
      ),
      'textualSpatialEntityCount', (
        SELECT count(*)
          FROM world.entities e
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

COMMENT ON TABLE world.historical_space_claim_evidence IS
  'Evidence links for historical space claims. Source/version/rights remain owned by evidence.material_evidence and source.*; no geometry is implied by a link.';
COMMENT ON FUNCTION world.read_historical_space_evidence(text) IS
  'Read-only EXP service projection. Textual spatial scope, spatial relations and unverified geometry claims remain distinct; missing evidence and metadata are reported, never inferred. SECURITY DEFINER owner is the BYPASSRLS migration executor.';
