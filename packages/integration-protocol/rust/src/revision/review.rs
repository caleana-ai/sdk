use super::{TaskQuestion, TaskResolutionKind, TaskRevisionContent, TaskRevisionIntent};
use crate::{
    bounded::Id,
    proposal::TaskAnalysisProposal,
    task::{DesktopTaskDefinition, TaskInput, TaskStep},
};
use serde::Serialize;
use serde_json::Value;
use std::collections::HashSet;

#[derive(Debug, PartialEq, Eq)]
pub enum TaskRevisionReviewError {
    Invalid,
    Conflict,
    Unresolved,
}

pub fn task_revision_questions(proposal: &TaskAnalysisProposal) -> Vec<TaskQuestion> {
    let mut questions: Vec<_> = proposal
        .candidate
        .issues
        .items()
        .iter()
        .map(|issue| TaskQuestion::AnalysisIssue { issue_id: issue.id })
        .collect();
    if proposal.source_issue.is_some() {
        questions.push(TaskQuestion::SourceIncomplete);
    }
    if let Some(reason) = &proposal.split_reason {
        questions.push(TaskQuestion::Split {
            reason: reason.clone(),
        });
    }
    questions
}

// Normalize only declared set arrays and display labels. JCS also collapses
// numeric -0/+0; neither change can supply missing task instructions.
fn semantic(value: &impl Serialize, sets: &[&str]) -> Result<Vec<u8>, TaskRevisionReviewError> {
    let mut value = serde_json::to_value(value).map_err(|_| TaskRevisionReviewError::Invalid)?;
    let object = value
        .as_object_mut()
        .ok_or(TaskRevisionReviewError::Invalid)?;
    object.remove("label");
    for key in sets {
        if let Some(Value::Array(values)) = object.get_mut(*key) {
            values.sort_by(|left, right| left.as_str().cmp(&right.as_str()));
        }
    }
    serde_jcs::to_vec(&value).map_err(|_| TaskRevisionReviewError::Invalid)
}
fn semantic_input(input: Option<&TaskInput>) -> Result<Option<Vec<u8>>, TaskRevisionReviewError> {
    input.map(|input| semantic(input, &["options"])).transpose()
}
fn changed_step(
    step: &TaskStep,
    content: &TaskRevisionContent,
    base: Option<&DesktopTaskDefinition>,
) -> Result<bool, TaskRevisionReviewError> {
    let Some(base) = base else {
        return Ok(true);
    };
    let Some(previous) = base
        .steps
        .items()
        .iter()
        .find(|previous| previous.id == step.id)
    else {
        return Ok(true);
    };
    if content.objective != base.objective
        || semantic(step, &["targetRoleIds", "inputKeys", "allowedActions"])?
            != semantic(previous, &["targetRoleIds", "inputKeys", "allowedActions"])?
    {
        return Ok(true);
    }
    for id in step.target_role_ids.items() {
        let current = content
            .targets
            .items()
            .iter()
            .find(|target| target.id == *id)
            .map(|target| semantic(target, &[]))
            .transpose()?;
        let previous = base
            .targets
            .items()
            .iter()
            .find(|target| target.id == *id)
            .map(|target| semantic(target, &[]))
            .transpose()?;
        if current != previous {
            return Ok(true);
        }
    }
    for key in step.input_keys.items() {
        let current = content
            .inputs
            .items()
            .iter()
            .find(|input| input.key() == key.as_str());
        let previous = base
            .inputs
            .items()
            .iter()
            .find(|input| input.key() == key.as_str());
        if semantic_input(current)? != semantic_input(previous)? {
            return Ok(true);
        }
    }
    Ok(false)
}

/// Pure eligibility only. This cannot establish actor/workspace ownership,
/// demonstrated provenance, human consent or authority to publish/execute.
pub fn review_task_revision(
    proposal: &TaskAnalysisProposal,
    intent: &TaskRevisionIntent,
) -> Result<Vec<Id>, TaskRevisionReviewError> {
    proposal
        .validate()
        .map_err(|_| TaskRevisionReviewError::Invalid)?;
    intent
        .validate()
        .map_err(|_| TaskRevisionReviewError::Invalid)?;
    if intent.proposal_id != proposal.id {
        return Err(TaskRevisionReviewError::Conflict);
    }
    let expected: HashSet<_> = task_revision_questions(proposal)
        .iter()
        .map(TaskQuestion::identity)
        .collect();
    if intent.resolutions.items().len() != expected.len()
        || intent
            .resolutions
            .items()
            .iter()
            .any(|resolution| !expected.contains(&resolution.question.identity()))
    {
        return Err(TaskRevisionReviewError::Unresolved);
    }
    let base = proposal.candidate.definition.as_ref();
    let mut changed = vec![];
    for step in intent.content.steps.items() {
        if changed_step(step, &intent.content, base)? {
            changed.push(step.id);
        }
    }
    for resolution in intent.resolutions.items() {
        if resolution.kind == TaskResolutionKind::Specify
            && !resolution
                .step_ids
                .items()
                .iter()
                .any(|id| changed.contains(id))
        {
            return Err(TaskRevisionReviewError::Unresolved);
        }
        if resolution.kind == TaskResolutionKind::Narrow
            && base.is_some_and(|base| {
                intent.content.objective == base.objective
                    && !(intent.content.steps.items().len() < base.steps.items().len()
                        && intent.content.steps.items().iter().all(|step| {
                            base.steps
                                .items()
                                .iter()
                                .any(|previous| previous.id == step.id)
                        }))
            })
        {
            return Err(TaskRevisionReviewError::Unresolved);
        }
    }
    Ok(changed)
}
