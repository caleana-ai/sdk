use crate::{
    bounded::{Fraction, Id, Integer, List, Text, UtcTimestamp, present},
    desktop::{Digest, Key, Modifier, ObservationPrivacy},
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

/// Native source measurements are not normalized execution coordinates.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct SourceMeasure(f64);
impl SourceMeasure {
    pub fn value(&self) -> f64 {
        self.0
    }
}
impl TryFrom<f64> for SourceMeasure {
    type Error = &'static str;
    fn try_from(value: f64) -> Result<Self, Self::Error> {
        if !value.is_finite() || value.abs() > 9007199254740991.0 {
            return Err("invalid source measurement");
        }
        Ok(Self(value))
    }
}
impl<'de> Deserialize<'de> for SourceMeasure {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        use serde::de::Error;
        Self::try_from(f64::deserialize(deserializer)?).map_err(D::Error::custom)
    }
}
impl JsonSchema for SourceMeasure {
    fn schema_name() -> String {
        "SourceMeasure".into()
    }
    fn json_schema(_: &mut schemars::r#gen::SchemaGenerator) -> schemars::schema::Schema {
        serde_json::from_value(serde_json::json!({"type":"number","minimum":-9007199254740991_i64,"maximum":9007199254740991_i64})).unwrap()
    }
}
/// Required nullable raw metadata; absence must not silently become a number.
#[derive(Debug, Clone, Serialize)]
#[serde(transparent)]
pub struct SourceInteger(pub Option<Integer<0, 9007199254740991>>);
impl<'de> Deserialize<'de> for SourceInteger {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        use serde::de::Error;
        let value = serde_json::Value::deserialize(deserializer)?;
        if value.is_null() {
            return Ok(Self(None));
        }
        serde_json::from_value(value)
            .map(|value| Self(Some(value)))
            .map_err(D::Error::custom)
    }
}
impl JsonSchema for SourceInteger {
    fn schema_name() -> String {
        "SourceInteger".into()
    }
    fn json_schema(generator: &mut schemars::r#gen::SchemaGenerator) -> schemars::schema::Schema {
        Option::<Integer<0, 9007199254740991>>::json_schema(generator)
    }
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum CoordinateUnit {
    Pixel,
    LogicalPoint,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum SourceAxes {
    RightDown,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureCoordinateSpace {
    pub id: Id,
    pub unit: CoordinateUnit,
    pub axes: SourceAxes,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SourcePoint {
    pub space_id: Id,
    pub x: SourceMeasure,
    pub y: SourceMeasure,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SourceCrop {
    pub space_id: Id,
    pub x: SourceMeasure,
    pub y: SourceMeasure,
    pub width: SourceMeasure,
    pub height: SourceMeasure,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum CaptureWindows {
    Selected {
        #[serde(rename = "surfaceIds")]
        surface_ids: List<Id, 1, 64>,
    },
    Application {},
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum CaptureAttribution {
    Surface {
        #[serde(rename = "scopeApplicationId")]
        scope_application_id: Id,
        #[serde(rename = "surfaceId")]
        surface_id: Id,
    },
    Application {
        #[serde(rename = "scopeApplicationId")]
        scope_application_id: Id,
    },
    Unattributed {},
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum PointerPhase {
    Down,
    Up,
    Drag,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum ScrollUnit {
    Pixel,
    LogicalPoint,
    Line,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ApplicationIdentity {
    pub namespace: Text<1, 64>,
    pub value: Text<1, 240>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ApplicationGrant {
    pub id: Id,
    pub name: Text<1, 256>,
    pub identity: ApplicationIdentity,
    pub windows: CaptureWindows,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureGrant {
    pub id: Id,
    pub generation: Integer<1, 9007199254740991>,
    pub applications: List<ApplicationGrant, 1, 16>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum ContextReason {
    Initial,
    Window,
    Document,
    Focus,
    ScopeExpanded,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureSurface {
    pub width: Integer<1, 16000000>,
    pub height: Integer<1, 16000000>,
    pub scale_milli: Integer<1, 16000>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ContextEpoch {
    pub id: Id,
    pub scope_application_id: Id,
    pub surface_id: Id,
    pub sequence: Integer<1, 4096>,
    pub started_ms: Integer<0, 301000>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Integer<0,301000>")]
    pub ended_ms: Option<Integer<0, 301000>>,
    pub surface: CaptureSurface,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Text<1,512>")]
    pub title: Option<Text<1, 512>>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Text<1,4096>")]
    pub document_url: Option<Text<1, 4096>>,
    pub reason: ContextReason,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct RedactionRect {
    pub x: Fraction,
    pub y: Fraction,
    pub width: Fraction,
    pub height: Fraction,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureFrame {
    pub id: Id,
    pub source_crop: SourceCrop,
    pub context_id: Id,
    pub started_ms: Integer<0, 301000>,
    pub completed_ms: Integer<0, 301000>,
    pub width: Integer<1, 1600>,
    pub height: Integer<1, 1600>,
    pub mime_type: FrameMime,
    pub byte_length: Integer<1, 1048576>,
    pub digest: Digest,
    pub redactions: List<RedactionRect, 0, 128>,
    pub privacy: ObservationPrivacy,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub enum FrameMime {
    #[serde(rename = "image/jpeg")]
    Jpeg,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum UnknownReason {
    UnrecognizedInput,
    EnrichmentUnavailable,
    ScopeExcluded,
    SecureExcluded,
    PrivacyExcluded,
    InputLost,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum ObservedInput {
    Pointer {
        point: SourcePoint,
        button: SourceInteger,
        count: SourceInteger,
        phase: PointerPhase,
    },
    Text {
        value: Text<1, 4096>,
    },
    Key {
        key: Key,
        modifiers: List<Modifier, 0, 4>,
    },
    Scroll {
        point: SourcePoint,
        x: SourceMeasure,
        y: SourceMeasure,
        unit: ScrollUnit,
    },
    Focus {},
    Copy {},
    Paste {},
    Unknown {
        reason: UnknownReason,
    },
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SemanticHint {
    pub role: Text<1, 128>,
    pub label: Text<0, 512>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Text<0,4096>")]
    pub value: Option<Text<0, 4096>>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureInput {
    pub id: Id,
    pub sequence: Integer<1, 4096>,
    pub occurred_ms: Integer<0, 301000>,
    pub received_ms: Integer<0, 301000>,
    pub attribution: CaptureAttribution,
    pub input: ObservedInput,
    pub privacy: ObservationPrivacy,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "SemanticHint")]
    pub semantic: Option<SemanticHint>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Id")]
    pub before_frame_id: Option<Id>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "Id")]
    pub after_frame_id: Option<Id>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum GapCode {
    InputLoss,
    VisualLoss,
    SecureExclusion,
    ScopeExclusion,
    Interruption,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureGap {
    pub id: Id,
    pub from_sequence: Integer<1, 4096>,
    pub to_sequence: Integer<1, 4096>,
    pub code: GapCode,
}
/// Shared manifest/proposal source-fact invariant, before any content audit.
pub(crate) fn validate_gap_ranges(
    gaps: &[CaptureGap],
    final_sequence: i64,
) -> Result<(), &'static str> {
    let mut ids = std::collections::HashSet::new();
    let mut ranges: std::collections::HashMap<u8, Vec<(i64, i64)>> =
        std::collections::HashMap::new();
    for gap in gaps {
        let from = gap.from_sequence.value();
        let to = gap.to_sequence.value();
        if !ids.insert(gap.id) || from > to || to > final_sequence {
            return Err("invalid source gap");
        }
        let code = match gap.code {
            GapCode::InputLoss => 0,
            GapCode::VisualLoss => 1,
            GapCode::SecureExclusion => 2,
            GapCode::ScopeExclusion => 3,
            GapCode::Interruption => 4,
        };
        let previous = ranges.entry(code).or_default();
        if previous
            .iter()
            .any(|(start, end)| from <= *end && to >= *start)
        {
            return Err("overlapping gap ranges");
        }
        previous.push((from, to));
    }
    Ok(())
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum CaptureTermination {
    Stopped,
    Interrupted,
    Limit,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RecordingManifest {
    pub schema_version: Integer<5, 5>,
    pub capture_id: Id,
    pub workspace_id: Id,
    pub started_at: UtcTimestamp,
    pub duration_ms: Integer<1, 301000>,
    pub scope: CaptureGrant,
    pub coordinate_spaces: List<CaptureCoordinateSpace, 0, 32>,
    pub contexts: List<ContextEpoch, 0, 4096>,
    pub events: List<CaptureInput, 0, 4096>,
    pub frames: List<CaptureFrame, 0, 512>,
    pub gaps: List<CaptureGap, 0, 256>,
    pub termination: CaptureTermination,
    pub final_sequence: Integer<0, 4096>,
    pub frame_count: Integer<0, 512>,
    pub manifest_digest: Digest,
}

fn register_surface(
    grant: &ApplicationGrant,
    surface: Id,
    owners: &mut std::collections::HashMap<Id, Id>,
) -> Result<(), &'static str> {
    match owners.get(&surface) {
        Some(owner) if *owner == grant.id => Ok(()),
        Some(_) => Err("surface owner mismatch"),
        None if matches!(grant.windows, CaptureWindows::Application {}) => {
            owners.insert(surface, grant.id);
            Ok(())
        }
        None => Err("surface outside scope"),
    }
}

impl RecordingManifest {
    pub fn validate(&self) -> Result<(), &'static str> {
        use std::collections::{HashMap, HashSet};
        let duration = self.duration_ms.value();
        let mut ids = HashSet::from([self.capture_id]);
        if !ids.insert(self.scope.id) {
            return Err("duplicate identity");
        }
        let mut applications = HashMap::new();
        let mut surface_owners = HashMap::new();
        for grant in self.scope.applications.items() {
            if !ids.insert(grant.id) {
                return Err("duplicate identity");
            }
            applications.insert(grant.id, grant);
            if let CaptureWindows::Selected { surface_ids } = &grant.windows {
                for surface in surface_ids.items() {
                    if surface_owners.insert(*surface, grant.id).is_some() {
                        return Err("duplicate surface grant");
                    }
                }
            }
        }
        let mut spaces = HashSet::new();
        for space in self.coordinate_spaces.items() {
            if !ids.insert(space.id) || !spaces.insert(space.id) {
                return Err("duplicate coordinate space");
            }
        }

        let mut contexts = HashMap::new();
        let mut epochs: HashMap<Id, (i64, i64)> = HashMap::new();
        let mut last_start = 0;
        for context in self.contexts.items() {
            if !ids.insert(context.id) {
                return Err("duplicate identity");
            }
            let grant = applications
                .get(&context.scope_application_id)
                .ok_or("unknown application grant")?;
            register_surface(grant, context.surface_id, &mut surface_owners)?;
            let start = context.started_ms.value();
            let end = context.ended_ms.as_ref().map_or(duration, Integer::value);
            if start < last_start
                || start > end
                || end > duration
                || context.surface.width.value() * context.surface.height.value() > 16000000
            {
                return Err("invalid context interval");
            }
            let (previous_sequence, previous_end) =
                epochs.get(&context.surface_id).copied().unwrap_or((0, 0));
            if context.sequence.value() != previous_sequence + 1 || start < previous_end {
                return Err("contradictory context epochs");
            }
            epochs.insert(context.surface_id, (context.sequence.value(), end));
            last_start = start;
            contexts.insert(context.id, context);
        }
        let mut frames = HashMap::new();
        let mut total_bytes = 0;
        for frame in self.frames.items() {
            if !ids.insert(frame.id) {
                return Err("duplicate identity");
            }
            let context = contexts
                .get(&frame.context_id)
                .ok_or("unknown frame context")?;
            if frame.started_ms.value() < context.started_ms.value()
                || frame.started_ms.value() > frame.completed_ms.value()
                || frame.completed_ms.value()
                    > context.ended_ms.as_ref().map_or(duration, Integer::value)
            {
                return Err("frame outside context");
            }
            let crop = &frame.source_crop;
            if !spaces.contains(&crop.space_id)
                || crop.width.value() <= 0.0
                || crop.height.value() <= 0.0
                || crop.width.value() * crop.height.value() > 16000000.0
                || (crop.x.value() + crop.width.value()).abs() > 9007199254740991.0
                || (crop.y.value() + crop.height.value()).abs() > 9007199254740991.0
            {
                return Err("invalid source crop");
            }
            for rect in frame.redactions.items() {
                if rect.width.value() <= 0.0
                    || rect.height.value() <= 0.0
                    || rect.x.value() + rect.width.value() > 1.0
                    || rect.y.value() + rect.height.value() > 1.0
                {
                    return Err("invalid redaction region");
                }
            }
            total_bytes += frame.byte_length.value();
            frames.insert(frame.id, frame);
        }
        if total_bytes > 67108864 || self.frame_count.value() != frames.len() as i64 {
            return Err("frame budget mismatch");
        }
        let mut event_sequences = HashSet::new();
        let mut events_by_sequence = HashMap::new();
        let mut last_sequence = 0;
        let mut last_time = 0;
        for event in self.events.items() {
            if !ids.insert(event.id) {
                return Err("duplicate identity");
            }
            let time = event.occurred_ms.value();
            let sequence = event.sequence.value();
            if sequence <= last_sequence
                || sequence > self.final_sequence.value()
                || time < last_time
                || time > event.received_ms.value()
                || event.received_ms.value() > duration
            {
                return Err("invalid input ordering");
            }
            last_sequence = sequence;
            last_time = time;
            event_sequences.insert(sequence);
            events_by_sequence.insert(sequence, event);
            if matches!(event.privacy, ObservationPrivacy::Excluded)
                && (!matches!(event.input, ObservedInput::Unknown { .. })
                    || event.semantic.is_some())
            {
                return Err("excluded input contains content");
            }
            if let ObservedInput::Unknown {
                reason:
                    UnknownReason::SecureExcluded
                    | UnknownReason::PrivacyExcluded
                    | UnknownReason::ScopeExcluded,
            } = &event.input
            {
                if !matches!(event.privacy, ObservationPrivacy::Excluded) {
                    return Err("suppressed input not excluded");
                }
            }
            let no_payload =
                matches!(event.input, ObservedInput::Unknown { .. }) && event.semantic.is_none();
            let excluded = matches!(event.privacy, ObservationPrivacy::Excluded);
            if excluded && (event.before_frame_id.is_some() || event.after_frame_id.is_some()) {
                return Err("excluded input links content");
            }
            match &event.attribution {
                CaptureAttribution::Unattributed {} => {
                    if !no_payload || !excluded {
                        return Err("unattributed input contains content");
                    }
                }
                CaptureAttribution::Application {
                    scope_application_id,
                } => {
                    let grant = applications
                        .get(scope_application_id)
                        .ok_or("unknown input application")?;
                    if !no_payload
                        || (!matches!(grant.windows, CaptureWindows::Application {}) && !excluded)
                    {
                        return Err("application input exceeds consent");
                    }
                }
                CaptureAttribution::Surface {
                    scope_application_id,
                    surface_id,
                } => {
                    let grant = applications
                        .get(scope_application_id)
                        .ok_or("unknown input application")?;
                    register_surface(grant, *surface_id, &mut surface_owners)?;
                    if matches!(
                        event.input,
                        ObservedInput::Unknown {
                            reason: UnknownReason::ScopeExcluded
                        }
                    ) {
                        return Err("surface input contradicts scope exclusion");
                    }
                }
            }
            match &event.input {
                ObservedInput::Pointer { point, .. } | ObservedInput::Scroll { point, .. } => {
                    if !spaces.contains(&point.space_id) {
                        return Err("unknown source coordinate space");
                    }
                }
                _ => {}
            }
            if let ObservedInput::Key { modifiers, .. } = &event.input {
                for (index, modifier) in modifiers.items().iter().enumerate() {
                    if modifiers.items()[..index].contains(modifier) {
                        return Err("duplicate key modifier");
                    }
                }
            }
            for (id, before) in [(event.before_frame_id, true), (event.after_frame_id, false)] {
                if let Some(id) = id {
                    let frame = frames.get(&id).ok_or("unknown linked frame")?;
                    let context = contexts
                        .get(&frame.context_id)
                        .ok_or("unknown linked context")?;
                    let scoped = match &event.attribution {
                        CaptureAttribution::Surface {
                            scope_application_id,
                            surface_id,
                        } => {
                            context.scope_application_id == *scope_application_id
                                && context.surface_id == *surface_id
                        }
                        CaptureAttribution::Application {
                            scope_application_id,
                        } => context.scope_application_id == *scope_application_id,
                        CaptureAttribution::Unattributed {} => false,
                    };
                    if !scoped
                        || (before && frame.completed_ms.value() > time)
                        || (!before && frame.started_ms.value() < time)
                    {
                        return Err("invalid linked frame");
                    }
                }
            }
        }

        let mut loss_sequences = HashSet::new();
        validate_gap_ranges(self.gaps.items(), self.final_sequence.value())?;
        for gap in self.gaps.items() {
            if !ids.insert(gap.id) {
                return Err("duplicate identity");
            }
            let from = gap.from_sequence.value();
            let to = gap.to_sequence.value();
            if matches!(gap.code, GapCode::InputLoss) {
                for sequence in from..=to {
                    if events_by_sequence.get(&sequence).is_some_and(|event| {
                        !matches!(
                            event.input,
                            ObservedInput::Unknown {
                                reason: UnknownReason::InputLost
                            }
                        )
                    }) {
                        return Err("loss contradicts observed input");
                    }
                    loss_sequences.insert(sequence);
                }
            }
            if matches!(gap.code, GapCode::SecureExclusion | GapCode::ScopeExclusion) {
                for sequence in from..=to {
                    let event = events_by_sequence
                        .get(&sequence)
                        .ok_or("exclusion has no observed input")?;
                    let matches = match gap.code {
                        GapCode::SecureExclusion => matches!(
                            event.input,
                            ObservedInput::Unknown {
                                reason: UnknownReason::SecureExcluded
                            }
                        ),
                        GapCode::ScopeExclusion => matches!(
                            event.input,
                            ObservedInput::Unknown {
                                reason: UnknownReason::ScopeExcluded
                            }
                        ),
                        _ => false,
                    };
                    if !matches {
                        return Err("exclusion contradicts input");
                    }
                }
            }
        }
        for sequence in 1..=self.final_sequence.value() {
            if !event_sequences.contains(&sequence) && !loss_sequences.contains(&sequence) {
                return Err("unaccounted input sequence");
            }
        }
        for event in self.events.items() {
            if matches!(
                event.input,
                ObservedInput::Unknown {
                    reason: UnknownReason::InputLost
                }
            ) && !loss_sequences.contains(&event.sequence.value())
            {
                return Err("unaccounted input loss");
            }
        }
        Ok(())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SourceRange {
    pub from_sequence: Integer<1, 4096>,
    pub to_sequence: Integer<1, 4096>,
}
