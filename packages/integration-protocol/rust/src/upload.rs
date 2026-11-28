//! Review declarations are validated data, never proof of authenticated identity
//! or of the desktop's human review. The receiving service owns those boundaries.
use crate::{
    bounded::{Id, Integer, List},
    desktop::ObservationPrivacy,
    evidence::{CaptureAttribution, CaptureWindows, RecordingManifest, SourceRange},
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum SourceNoticeReason {
    PrivacyWithheld,
    VisualUnavailable,
    AccessibilityIncomplete,
    InputUnavailable,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SourceNotice {
    pub id: Id,
    pub target: CaptureAttribution,
    pub started_ms: Integer<0, 301000>,
    pub completed_ms: Integer<0, 301000>,
    pub reason: SourceNoticeReason,
}
impl SourceNotice {
    pub fn validate(&self) -> Result<(), &'static str> {
        if self.started_ms.value() > self.completed_ms.value()
            || (matches!(self.reason, SourceNoticeReason::InputUnavailable)
                && !matches!(self.target, CaptureAttribution::Unattributed {}))
            || (matches!(
                self.reason,
                SourceNoticeReason::PrivacyWithheld | SourceNoticeReason::AccessibilityIncomplete
            ) && !matches!(self.target, CaptureAttribution::Surface { .. }))
        {
            return Err("invalid source notice");
        }
        Ok(())
    }
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureReview {
    pub metadata_reviewed: bool,
    pub frame_ids: List<Id, 0, 512>,
    pub event_ranges: List<SourceRange, 0, 4096>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureAdmission {
    pub manifest: RecordingManifest,
    pub review: CaptureReview,
    pub notices: List<SourceNotice, 0, 1024>,
}
impl CaptureAdmission {
    pub fn validate(&self) -> Result<(), &'static str> {
        use crate::evidence::{ObservedInput, UnknownReason};
        self.manifest.validate()?;
        self.validate_notices()?;
        if !self.review.metadata_reviewed
            || self
                .review
                .frame_ids
                .items()
                .windows(2)
                .any(|pair| pair[0] >= pair[1])
        {
            return Err("unreviewed or unordered capture selection");
        }
        let mut frames = HashSet::new();
        for frame in self.manifest.frames.items() {
            match frame.privacy {
                ObservationPrivacy::Inspected => {
                    frames.insert(frame.id);
                }
                ObservationPrivacy::Excluded => {}
                ObservationPrivacy::NeedsReview => return Err("unreviewed frame"),
            }
        }
        if frames.len() != self.review.frame_ids.items().len()
            || !self
                .review
                .frame_ids
                .items()
                .iter()
                .all(|id| frames.contains(id))
        {
            return Err("frame selection mismatch");
        }
        let mut events = HashSet::new();
        for event in self.manifest.events.items() {
            match event.privacy {
                ObservationPrivacy::Inspected => {
                    if !matches!(
                        event.input,
                        ObservedInput::Unknown {
                            reason: UnknownReason::InputLost
                        }
                    ) {
                        events.insert(event.sequence.value());
                    }
                }
                ObservationPrivacy::Excluded => {}
                ObservationPrivacy::NeedsReview => return Err("unreviewed event"),
            }
        }
        let mut last = 0;
        for range in self.review.event_ranges.items() {
            let from = range.from_sequence.value();
            let to = range.to_sequence.value();
            if from > to || from <= last {
                return Err("invalid reviewed range");
            }
            for sequence in from..=to {
                if !events.remove(&sequence) {
                    return Err("event selection mismatch");
                }
            }
            last = to;
        }
        if !events.is_empty() {
            return Err("unreviewed event selection");
        }
        Ok(())
    }
    fn validate_notices(&self) -> Result<(), &'static str> {
        let source = &self.manifest;
        let mut ids = HashSet::from([source.capture_id, source.scope.id]);
        ids.extend(source.scope.applications.items().iter().map(|app| app.id));
        ids.extend(
            source
                .coordinate_spaces
                .items()
                .iter()
                .map(|space| space.id),
        );
        ids.extend(source.contexts.items().iter().map(|context| context.id));
        ids.extend(source.frames.items().iter().map(|frame| frame.id));
        ids.extend(source.events.items().iter().map(|event| event.id));
        ids.extend(source.gaps.items().iter().map(|gap| gap.id));
        let mut owners = HashMap::new();
        for app in source.scope.applications.items() {
            if let CaptureWindows::Selected { surface_ids } = &app.windows {
                for surface in surface_ids.items() {
                    owners.insert(*surface, app.id);
                }
            }
        }
        for context in source.contexts.items() {
            owners.insert(context.surface_id, context.scope_application_id);
        }
        for event in source.events.items() {
            if let CaptureAttribution::Surface {
                scope_application_id,
                surface_id,
            } = event.attribution
            {
                owners.insert(surface_id, scope_application_id);
            }
        }
        let source_ids = ids.clone();
        let notice_ids: HashSet<Id> = self
            .notices
            .items()
            .iter()
            .map(|notice| notice.id)
            .collect();
        ids.extend(owners.keys().copied());
        for notice in self.notices.items() {
            if let CaptureAttribution::Surface { surface_id, .. } = notice.target {
                if !owners.contains_key(&surface_id)
                    && (source_ids.contains(&surface_id) || notice_ids.contains(&surface_id))
                {
                    return Err("notice surface aliases another source identity");
                }
                ids.insert(surface_id);
            }
        }
        for notice in self.notices.items() {
            notice.validate()?;
            if !ids.insert(notice.id) || notice.completed_ms.value() > source.duration_ms.value() {
                return Err("invalid source notice identity or interval");
            }
            let (application, surface) = match notice.target {
                CaptureAttribution::Unattributed {} => continue,
                CaptureAttribution::Application {
                    scope_application_id,
                } => (scope_application_id, None),
                CaptureAttribution::Surface {
                    scope_application_id,
                    surface_id,
                } => (scope_application_id, Some(surface_id)),
            };
            let grant = source
                .scope
                .applications
                .items()
                .iter()
                .find(|app| app.id == application)
                .ok_or("unknown notice application")?;
            if let Some(surface) = surface {
                if let Some(owner) = owners.get(&surface) {
                    if *owner != application {
                        return Err("notice surface owner mismatch");
                    }
                } else if !matches!(grant.windows, CaptureWindows::Application {}) {
                    return Err("notice surface outside capture scope");
                }
                owners.insert(surface, application);
            } else if !matches!(grant.windows, CaptureWindows::Application {}) {
                return Err("notice application outside capture scope");
            }
        }
        Ok(())
    }
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum CaptureUploadState {
    Uploading,
    Ready,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CaptureAdmissionReceipt {
    pub upload_id: Id,
    pub expires_in_ms: crate::bounded::Integer<1, 1800000>,
    pub state: CaptureUploadState,
}
