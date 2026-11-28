//! Authenticated human intent supplies task content, never capture provenance.
use crate::{
    bounded::{Id, List, Text, UtcTimestamp, blank, present},
    desktop::Digest,
    proposal::TaskAnalysisSplitReason,
    task::{DesktopTaskDefinition, TaskInput, TaskStep, TaskTarget},
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

mod review;
pub use review::{TaskRevisionReviewError, review_task_revision, task_revision_questions};

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskRevisionContent {
    pub name: Text<1, 128>,
    pub description: Text<0, 1024>,
    pub objective: Text<1, 4096>,
    pub targets: List<TaskTarget, 1, 16>,
    pub inputs: List<TaskInput, 0, 16>,
    pub steps: List<TaskStep, 1, 32>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum TaskQuestion {
    AnalysisIssue {
        #[serde(rename = "issueId")]
        issue_id: Id,
    },
    SourceIncomplete,
    Split {
        reason: TaskAnalysisSplitReason,
    },
}
impl TaskQuestion {
    pub fn identity(&self) -> String {
        match self {
            Self::AnalysisIssue { issue_id } => format!("issue:{}", issue_id.value()),
            Self::SourceIncomplete => "source-incomplete".into(),
            Self::Split {
                reason: TaskAnalysisSplitReason::EvidenceBudget,
            } => "split:evidence-budget".into(),
            Self::Split {
                reason: TaskAnalysisSplitReason::TaskSize,
            } => "split:task-size".into(),
        }
    }
}
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum TaskResolutionKind {
    Specify,
    Narrow,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskResolution {
    pub question: TaskQuestion,
    pub kind: TaskResolutionKind,
    pub step_ids: List<Id, 1, 32>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ExistingWorkflowDestination {
    pub id: Id,
    pub expected_version_id: Id,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskRevisionIntent {
    pub request_id: Id,
    pub proposal_id: Id,
    pub workspace_id: Id,
    pub content: TaskRevisionContent,
    pub resolutions: List<TaskResolution, 0, 34>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "ExistingWorkflowDestination")]
    pub workflow: Option<ExistingWorkflowDestination>,
    pub reviewed: bool,
}
impl TaskRevisionIntent {
    pub fn validate(&self) -> Result<(), &'static str> {
        if !self.reviewed || blank(self.content.name.as_str()) {
            return Err("task review required");
        }
        DesktopTaskDefinition::validate_content(
            self.content.objective.as_str(),
            self.content.targets.items(),
            self.content.inputs.items(),
            self.content.steps.items(),
        )?;
        let steps: Vec<Id> = self
            .content
            .steps
            .items()
            .iter()
            .map(|step| step.id)
            .collect();
        let mut questions = HashSet::new();
        for resolution in self.resolutions.items() {
            if !questions.insert(resolution.question.identity()) {
                return Err("duplicate question resolution");
            }
            let mut unique = HashSet::new();
            if !resolution
                .step_ids
                .items()
                .iter()
                .all(|id| steps.contains(id) && unique.insert(*id))
            {
                return Err("invalid resolution steps");
            }
            if resolution.kind == TaskResolutionKind::Narrow
                && resolution.step_ids.items() != steps.as_slice()
            {
                return Err("narrow resolution must name complete final task scope");
            }
        }
        Ok(())
    }
}

/// Durable acknowledgement contains immutable server facts, never execution authority.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskPublicationReceipt {
    pub id: Id,
    pub request_id: Id,
    pub request_digest: Digest,
    pub workspace_id: Id,
    pub proposal_id: Id,
    pub workflow_id: Id,
    pub workflow_version_id: Id,
    pub created_at: UtcTimestamp,
}

/// Durable proof that this exact request cannot subsequently publish.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskPublicationRejection {
    pub id: Id,
    pub actor_id: Id,
    pub request_id: Id,
    pub request_digest: Digest,
    pub workspace_id: Id,
    pub proposal_id: Id,
    pub reason: TaskPublicationRejectionReason,
    pub created_at: UtcTimestamp,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum TaskPublicationRejectionReason {
    ProposalUnavailable,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum TaskPublicationResolution {
    Committed { receipt: TaskPublicationReceipt },
    Rejected { rejection: TaskPublicationRejection },
}

/// Local authoring text, never source evidence, consent or execution authority.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RecordingAuthoringContext {
    pub capture_id: Id,
    pub revision: crate::bounded::Integer<1, 2147483647>,
    pub brief: Text<0, 2000>,
}
