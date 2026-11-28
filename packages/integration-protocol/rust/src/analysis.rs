//! Model-authored claims, not source authority or permission to execute a task.
//! The feature compiler must bind coverage to the actual final source sequence,
//! preserve source-owned blockers, and join provenance to analyzed evidence.
use crate::{
    bounded::{Id, Integer, List, Text, blank, present},
    task::{DesktopTaskDefinition, StepProvenance},
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskAnalysisIntent {
    pub upload_id: Id,
    pub brief: Text<1, 2000>,
}
impl TaskAnalysisIntent {
    pub fn validate(&self) -> Result<(), &'static str> {
        if blank(self.brief.as_str()) {
            return Err("missing task intent");
        }
        Ok(())
    }
}

/// Interpretation runs several bounded model calls, so it outlives one HTTP
/// request. The service accepts it as background work; the caller polls the
/// analysis until it returns the proposal or the rejection.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskAnalysisPending {
    pub analysis_id: Id,
    pub poll_after_ms: Integer<250, 10000>,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum AnalysisIssueCode {
    IntentUnclear,
    MissingEvidence,
    PrivacyExcluded,
    TargetUnavailable,
    UnsupportedEffect,
    NeedsSplit,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AnalysisIssue {
    pub id: Id,
    pub code: AnalysisIssueCode,
    pub question: Text<1, 1024>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(
    tag = "disposition",
    rename_all = "kebab-case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum AnalysisCoverage {
    Explained {
        #[serde(rename = "fromSequence")]
        from_sequence: Integer<1, 4096>,
        #[serde(rename = "toSequence")]
        to_sequence: Integer<1, 4096>,
        #[serde(rename = "stepId")]
        step_id: Id,
        #[serde(rename = "frameIds")]
        frame_ids: List<Id, 0, 16>,
    },
    Supporting {
        #[serde(rename = "fromSequence")]
        from_sequence: Integer<1, 4096>,
        #[serde(rename = "toSequence")]
        to_sequence: Integer<1, 4096>,
        #[serde(
            rename = "stepId",
            default,
            deserialize_with = "present",
            skip_serializing_if = "Option::is_none"
        )]
        #[schemars(with = "Id")]
        step_id: Option<Id>,
        #[serde(rename = "frameIds")]
        frame_ids: List<Id, 0, 16>,
        explanation: Text<1, 512>,
    },
    NeedsReview {
        #[serde(rename = "fromSequence")]
        from_sequence: Integer<1, 4096>,
        #[serde(rename = "toSequence")]
        to_sequence: Integer<1, 4096>,
        #[serde(rename = "issueId")]
        issue_id: Id,
        #[serde(rename = "frameIds")]
        frame_ids: List<Id, 0, 16>,
    },
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskAnalysisCandidate {
    pub name: Text<1, 128>,
    pub description: Text<0, 2048>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "DesktopTaskDefinition")]
    pub definition: Option<DesktopTaskDefinition>,
    pub coverage: List<AnalysisCoverage, 0, 4096>,
    pub issues: List<AnalysisIssue, 0, 32>,
}
impl TaskAnalysisCandidate {
    pub fn validate(&self) -> Result<(), &'static str> {
        if blank(self.name.as_str())
            || (self.definition.is_none() && self.issues.items().is_empty())
        {
            return Err("missing draft or question");
        }
        let mut steps = HashSet::new();
        if let Some(definition) = &self.definition {
            definition.validate()?;
            if definition
                .provenance
                .steps
                .items()
                .iter()
                .any(|source| matches!(source, StepProvenance::Clarification { .. }))
            {
                return Err("model cannot declare human clarification");
            }
            steps.extend(definition.steps.items().iter().map(|step| step.id));
        }
        let mut issues = HashSet::new();
        for issue in self.issues.items() {
            if blank(issue.question.as_str()) || !issues.insert(issue.id) {
                return Err("invalid analysis question");
            }
        }
        let mut next = 1;
        for coverage in self.coverage.items() {
            let (from, to, frames) = match coverage {
                AnalysisCoverage::Explained {
                    from_sequence,
                    to_sequence,
                    step_id,
                    frame_ids,
                } => {
                    if !steps.contains(step_id) {
                        return Err("unknown explained step");
                    }
                    (from_sequence, to_sequence, frame_ids)
                }
                AnalysisCoverage::Supporting {
                    from_sequence,
                    to_sequence,
                    step_id,
                    frame_ids,
                    explanation,
                } => {
                    if blank(explanation.as_str()) || step_id.is_some_and(|id| !steps.contains(&id))
                    {
                        return Err("invalid supporting explanation");
                    }
                    (from_sequence, to_sequence, frame_ids)
                }
                AnalysisCoverage::NeedsReview {
                    from_sequence,
                    to_sequence,
                    issue_id,
                    frame_ids,
                } => {
                    if !issues.contains(issue_id) {
                        return Err("unknown analysis issue");
                    }
                    (from_sequence, to_sequence, frame_ids)
                }
            };
            if from.value() != next
                || to.value() < from.value()
                || frames.items().iter().collect::<HashSet<_>>().len() != frames.items().len()
            {
                return Err("invalid analysis coverage");
            }
            next = to.value() + 1;
        }
        Ok(())
    }
}
