//! Service-constructed authoring review data. Parsing establishes consistency,
//! not source authenticity, human review, saved-version binding or execution.
use crate::{
    analysis::{AnalysisCoverage, AnalysisIssueCode, TaskAnalysisCandidate},
    bounded::{Id, Integer, List, Text, blank, present},
    desktop::Digest,
    evidence::{CaptureGap, CaptureTermination, GapCode, SourceRange, validate_gap_ranges},
    upload::SourceNotice,
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskSourceState {
    pub termination: CaptureTermination,
    pub final_sequence: Integer<0, 4096>,
    pub gaps: List<CaptureGap, 0, 256>,
    pub excluded_event_ranges: List<SourceRange, 0, 4096>,
    pub excluded_frame_ids: List<Id, 0, 512>,
    pub notices: List<SourceNotice, 0, 1024>,
}
impl TaskSourceState {
    fn excluded_sequences(&self) -> HashSet<i64> {
        self.excluded_event_ranges
            .items()
            .iter()
            .flat_map(|range| range.from_sequence.value()..=range.to_sequence.value())
            .collect()
    }
    fn forbidden_sequences(&self) -> HashSet<i64> {
        let mut sequences = self.excluded_sequences();
        for gap in self.gaps.items() {
            if matches!(gap.code, GapCode::InputLoss) {
                sequences.extend(gap.from_sequence.value()..=gap.to_sequence.value());
            }
        }
        sequences
    }
    fn validate(&self) -> Result<(), &'static str> {
        let mut notice_ids = HashSet::new();
        for notice in self.notices.items() {
            notice.validate()?;
            if !notice_ids.insert(notice.id)
                || self.gaps.items().iter().any(|gap| gap.id == notice.id)
                || self.excluded_frame_ids.items().contains(&notice.id)
            {
                return Err("duplicate source notice identity");
            }
        }
        validate_gap_ranges(self.gaps.items(), self.final_sequence.value())?;
        let mut last = 0;
        for range in self.excluded_event_ranges.items() {
            if range.from_sequence.value() <= last
                || range.from_sequence.value() > range.to_sequence.value()
                || range.to_sequence.value() > self.final_sequence.value()
            {
                return Err("invalid source exclusion range");
            }
            last = range.to_sequence.value();
        }
        if self
            .excluded_frame_ids
            .items()
            .iter()
            .collect::<HashSet<_>>()
            .len()
            != self.excluded_frame_ids.items().len()
        {
            return Err("duplicate source frame exclusion");
        }
        let excluded = self.excluded_sequences();
        if self.gaps.items().iter().any(|gap| {
            matches!(gap.code, GapCode::SecureExclusion | GapCode::ScopeExclusion)
                && (gap.from_sequence.value()..=gap.to_sequence.value())
                    .any(|sequence| !excluded.contains(&sequence))
        }) {
            return Err("exclusion gap not represented in source exclusions");
        }
        Ok(())
    }
    fn requires_clarification(&self) -> bool {
        !matches!(self.termination, CaptureTermination::Stopped)
            || !self.gaps.items().is_empty()
            || !self.excluded_event_ranges.items().is_empty()
    }
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum TaskSourceIssueCode {
    SourceIncomplete,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskSourceIssue {
    pub code: TaskSourceIssueCode,
    pub question: Text<1, 1024>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AnalysisModelReference {
    pub prompt_name: Text<1, 128>,
    pub prompt_version: Integer<1, 9007199254740991>,
    pub model_alias: Text<1, 128>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "origin", rename_all = "kebab-case", deny_unknown_fields)]
pub enum TaskAnalysisProvenance {
    Model {
        references: List<AnalysisModelReference, 1, 8>,
    },
    SourceAudit,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum TaskAnalysisSplitReason {
    EvidenceBudget,
    TaskSize,
}
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum TaskAnalysisStatus {
    ReviewReady,
    NeedsClarification,
    NeedsSplit,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskAnalysisProposal {
    pub id: Id,
    pub capture_id: Id,
    pub manifest_digest: Digest,
    pub status: TaskAnalysisStatus,
    pub candidate: TaskAnalysisCandidate,
    pub source_state: TaskSourceState,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "TaskSourceIssue")]
    pub source_issue: Option<TaskSourceIssue>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "TaskAnalysisSplitReason")]
    pub split_reason: Option<TaskAnalysisSplitReason>,
    pub provenance: TaskAnalysisProvenance,
}
impl TaskAnalysisProposal {
    /// Presentation state only. These values never authorize save or execution.
    pub fn derived_status(&self) -> TaskAnalysisStatus {
        if self.split_reason.is_some() {
            TaskAnalysisStatus::NeedsSplit
        } else if self.candidate.definition.is_some()
            && self.candidate.issues.items().is_empty()
            && self.source_issue.is_none()
        {
            TaskAnalysisStatus::ReviewReady
        } else {
            TaskAnalysisStatus::NeedsClarification
        }
    }
    pub fn validate(&self) -> Result<(), &'static str> {
        self.candidate.validate()?;
        self.source_state.validate()?;
        let forbidden = self.source_state.forbidden_sequences();
        let excluded_frames: HashSet<_> = self
            .source_state
            .excluded_frame_ids
            .items()
            .iter()
            .collect();
        for item in self.candidate.coverage.items() {
            let (from, to, frames, explained) = match item {
                AnalysisCoverage::Explained {
                    from_sequence,
                    to_sequence,
                    frame_ids,
                    ..
                } => (from_sequence.value(), to_sequence.value(), frame_ids, true),
                AnalysisCoverage::Supporting {
                    from_sequence,
                    to_sequence,
                    frame_ids,
                    ..
                }
                | AnalysisCoverage::NeedsReview {
                    from_sequence,
                    to_sequence,
                    frame_ids,
                    ..
                } => (from_sequence.value(), to_sequence.value(), frame_ids, false),
            };
            if frames.items().iter().any(|id| excluded_frames.contains(id))
                || explained && (from..=to).any(|sequence| forbidden.contains(&sequence))
            {
                return Err("coverage contradicts source exclusions or loss");
            }
        }
        if self
            .candidate
            .definition
            .as_ref()
            .is_some_and(|definition| {
                definition
                    .provenance
                    .steps
                    .items()
                    .iter()
                    .any(|source| match source {
                        crate::task::StepProvenance::Demonstration { event_ranges, .. } => {
                            event_ranges.items().iter().any(|range| {
                                range.to_sequence.value() > self.source_state.final_sequence.value()
                                    || (range.from_sequence.value()..=range.to_sequence.value())
                                        .any(|sequence| forbidden.contains(&sequence))
                            })
                        }
                        crate::task::StepProvenance::Clarification { .. } => true,
                    })
            })
        {
            return Err("demonstrated provenance contradicts source facts");
        }
        let last = self
            .candidate
            .coverage
            .items()
            .last()
            .map_or(0, |item| match item {
                AnalysisCoverage::Explained { to_sequence, .. }
                | AnalysisCoverage::Supporting { to_sequence, .. }
                | AnalysisCoverage::NeedsReview { to_sequence, .. } => to_sequence.value(),
            });
        if last != self.source_state.final_sequence.value()
            || self
                .candidate
                .definition
                .as_ref()
                .is_some_and(|definition| {
                    definition.provenance.capture_digest != self.manifest_digest
                })
        {
            return Err("source commitment mismatch");
        }
        if self.source_state.requires_clarification() && self.source_issue.is_none()
            || self
                .source_issue
                .as_ref()
                .is_some_and(|issue| blank(issue.question.as_str()))
        {
            return Err("source clarification missing");
        }
        if self.status != self.derived_status()
            || self.split_reason.is_some()
                && !self
                    .candidate
                    .issues
                    .items()
                    .iter()
                    .any(|issue| matches!(issue.code, AnalysisIssueCode::NeedsSplit))
        {
            return Err("invalid review status");
        }
        match &self.provenance {
            TaskAnalysisProvenance::SourceAudit => {
                if self.candidate.definition.is_some() {
                    return Err("source audit cannot invent task definition");
                }
            }
            TaskAnalysisProvenance::Model { references } => {
                let mut seen = HashSet::new();
                for reference in references.items() {
                    if blank(reference.prompt_name.as_str())
                        || blank(reference.model_alias.as_str())
                        || !seen.insert((
                            reference.prompt_name.as_str(),
                            reference.prompt_version.value(),
                            reference.model_alias.as_str(),
                        ))
                    {
                        return Err("invalid analysis provenance");
                    }
                }
            }
        }
        Ok(())
    }
}
