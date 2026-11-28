//! Durable task intent is independent of machine handles and raw demonstrations.
use crate::{
    bounded::{Id, Integer, List, Text, blank, present},
    desktop::{ActionFamily, Digest, StagedBatch},
    evidence::{ApplicationIdentity, SourceRange},
};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct InputKey(String);
impl InputKey {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}
impl<'de> Deserialize<'de> for InputKey {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        if !(1..=32).contains(&value.len())
            || !value.as_bytes()[0].is_ascii_lowercase()
            || !value
                .bytes()
                .all(|v| v.is_ascii_lowercase() || v.is_ascii_digit() || v == b'_')
        {
            return Err(serde::de::Error::custom("invalid input key"));
        }
        Ok(Self(value))
    }
}
impl JsonSchema for InputKey {
    fn schema_name() -> String {
        "InputKey".into()
    }
    fn json_schema(_: &mut schemars::r#gen::SchemaGenerator) -> schemars::schema::Schema {
        serde_json::from_value(
            serde_json::json!({"type":"string","pattern":"^[a-z][a-z0-9_]{0,31}$"}),
        )
        .unwrap()
    }
}
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct FiniteNumber(f64);
impl FiniteNumber {
    pub fn value(&self) -> f64 {
        self.0
    }
}
impl<'de> Deserialize<'de> for FiniteNumber {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = f64::deserialize(deserializer)?;
        if !value.is_finite() {
            return Err(serde::de::Error::custom("invalid finite number"));
        }
        Ok(Self(value))
    }
}
impl JsonSchema for FiniteNumber {
    fn schema_name() -> String {
        "FiniteNumber".into()
    }
    fn json_schema(_: &mut schemars::r#gen::SchemaGenerator) -> schemars::schema::Schema {
        serde_json::from_value(serde_json::json!({"type":"number"})).unwrap()
    }
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskTarget {
    pub id: Id,
    pub label: Text<1, 128>,
    #[serde(
        default,
        deserialize_with = "present",
        skip_serializing_if = "Option::is_none"
    )]
    #[schemars(with = "ApplicationIdentity")]
    pub application: Option<ApplicationIdentity>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(
    tag = "type",
    rename_all = "kebab-case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum TaskInput {
    Text {
        key: InputKey,
        label: Text<1, 128>,
        #[serde(rename = "maxLength")]
        max_length: Integer<1, 4096>,
        multiline: bool,
    },
    Number {
        key: InputKey,
        label: Text<1, 128>,
        min: FiniteNumber,
        max: FiniteNumber,
    },
    Boolean {
        key: InputKey,
        label: Text<1, 128>,
    },
    Choice {
        key: InputKey,
        label: Text<1, 128>,
        options: List<Text<1, 256>, 1, 64>,
    },
}
impl TaskInput {
    pub fn key(&self) -> &str {
        match self {
            Self::Text { key, .. }
            | Self::Number { key, .. }
            | Self::Boolean { key, .. }
            | Self::Choice { key, .. } => key.as_str(),
        }
    }
    pub fn label(&self) -> &str {
        match self {
            Self::Text { label, .. }
            | Self::Number { label, .. }
            | Self::Boolean { label, .. }
            | Self::Choice { label, .. } => label.as_str(),
        }
    }
}
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum StoppingPoint {
    Continue,
    Confirm,
    Finish,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskStep {
    pub id: Id,
    pub label: Text<1, 128>,
    pub instruction: Text<1, 4096>,
    pub target_role_ids: List<Id, 1, 16>,
    pub input_keys: List<InputKey, 0, 16>,
    pub allowed_actions: List<ActionFamily, 1, 9>,
    pub expected_result: Text<1, 2048>,
    pub stopping_point: StoppingPoint,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(
    tag = "origin",
    rename_all = "kebab-case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum StepProvenance {
    Demonstration {
        #[serde(rename = "stepId")]
        step_id: Id,
        #[serde(rename = "eventRanges")]
        event_ranges: List<SourceRange, 0, 4096>,
        #[serde(rename = "frameDigests")]
        frame_digests: List<Digest, 0, 512>,
    },
    Clarification {
        #[serde(rename = "stepId")]
        step_id: Id,
    },
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TaskProvenance {
    pub capture_digest: Digest,
    pub steps: List<StepProvenance, 1, 32>,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DesktopTaskDefinition {
    pub schema_version: Integer<3, 3>,
    pub execution_kind: TaskExecutionKind,
    pub objective: Text<1, 4096>,
    pub targets: List<TaskTarget, 1, 16>,
    pub inputs: List<TaskInput, 0, 16>,
    pub steps: List<TaskStep, 1, 32>,
    pub provenance: TaskProvenance,
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub enum TaskExecutionKind {
    #[serde(rename = "desktop-task/v3")]
    DesktopTask,
}
impl DesktopTaskDefinition {
    /// Structural task membership only; native approval/freshness and the
    /// authoritative saved-version binding remain runtime responsibilities.
    pub fn validate_batch(&self, batch: &StagedBatch) -> Result<(), &'static str> {
        self.validate()?;
        batch.validate()?;
        let step = self
            .steps
            .items()
            .iter()
            .find(|step| step.id == batch.task_step_id)
            .ok_or("unknown task step")?;
        if !step
            .target_role_ids
            .items()
            .contains(&batch.observation.target_role_id)
            || batch.actions.items().iter().any(|action| {
                !step
                    .target_role_ids
                    .items()
                    .contains(&action.target_role_id)
                    || !step
                        .allowed_actions
                        .items()
                        .contains(&action.operation.family())
            })
        {
            return Err("action outside declared task capability");
        }
        Ok(())
    }
    pub fn validate(&self) -> Result<(), &'static str> {
        Self::validate_content(
            self.objective.as_str(),
            self.targets.items(),
            self.inputs.items(),
            self.steps.items(),
        )?;
        if self.steps.items().len() != self.provenance.steps.items().len() {
            return Err("incomplete provenance");
        }
        for (step, source) in self.steps.items().iter().zip(self.provenance.steps.items()) {
            match source {
                StepProvenance::Clarification { step_id } => {
                    if *step_id != step.id {
                        return Err("unknown clarification step");
                    }
                }
                StepProvenance::Demonstration {
                    step_id,
                    event_ranges,
                    frame_digests,
                } => {
                    if *step_id != step.id
                        || (event_ranges.items().is_empty() && frame_digests.items().is_empty())
                    {
                        return Err("missing demonstration source");
                    }
                    let mut last = 0;
                    for range in event_ranges.items() {
                        if range.from_sequence.value() > range.to_sequence.value()
                            || range.from_sequence.value() <= last
                        {
                            return Err("invalid source range");
                        }
                        last = range.to_sequence.value();
                    }
                    for (index, digest) in frame_digests.items().iter().enumerate() {
                        if frame_digests.items()[..index].contains(digest) {
                            return Err("duplicate source frame");
                        }
                    }
                }
            }
        }
        Ok(())
    }
    pub fn validate_content(
        objective: &str,
        targets: &[TaskTarget],
        inputs: &[TaskInput],
        steps: &[TaskStep],
    ) -> Result<(), &'static str> {
        if blank(objective) {
            return Err("empty task objective");
        }
        let mut identities = HashSet::new();
        let mut target_labels = HashSet::new();
        let mut roles = HashSet::new();
        for target in targets {
            if blank(target.label.as_str()) {
                return Err("empty target label");
            }
            if !identities.insert(target.id) || !target_labels.insert(target.label.as_str()) {
                return Err("duplicate target");
            }
            roles.insert(target.id);
        }
        let mut keys = HashSet::new();
        let mut labels = HashSet::new();
        for input in inputs {
            if blank(input.label()) {
                return Err("empty input label");
            }
            if !keys.insert(input.key()) || !labels.insert(input.label()) {
                return Err("duplicate input");
            }
            match input {
                TaskInput::Number { min, max, .. } if min.value() > max.value() => {
                    return Err("reversed numeric bounds");
                }
                TaskInput::Choice { options, .. } => {
                    let mut seen = HashSet::new();
                    if !options
                        .items()
                        .iter()
                        .all(|option| seen.insert(option.as_str()))
                    {
                        return Err("duplicate choice");
                    }
                }
                _ => {}
            }
        }
        for (index, step) in steps.iter().enumerate() {
            if [
                step.label.as_str(),
                step.instruction.as_str(),
                step.expected_result.as_str(),
            ]
            .iter()
            .any(|value| blank(value))
            {
                return Err("empty task instruction");
            }
            if !identities.insert(step.id) {
                return Err("duplicate step");
            }
            let mut references = HashSet::new();
            if !step
                .target_role_ids
                .items()
                .iter()
                .all(|id| roles.contains(id) && references.insert(*id))
            {
                return Err("invalid target reference");
            }
            let mut references = HashSet::new();
            if !step
                .input_keys
                .items()
                .iter()
                .all(|key| keys.contains(key.as_str()) && references.insert(key.as_str()))
            {
                return Err("invalid input reference");
            }
            let mut families = HashSet::new();
            if !step
                .allowed_actions
                .items()
                .iter()
                .all(|family| families.insert(family))
            {
                return Err("duplicate action family");
            }
            if (step.stopping_point == StoppingPoint::Finish) != (index + 1 == steps.len()) {
                return Err("invalid task stopping point");
            }
        }
        Ok(())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(untagged)]
pub enum TaskInputValue {
    Text(Text<0, 4096>),
    Number(FiniteNumber),
    Boolean(bool),
}
impl TaskInput {
    pub fn accepts(&self, value: &TaskInputValue) -> bool {
        match (self, value) {
            (
                Self::Text {
                    max_length,
                    multiline,
                    ..
                },
                TaskInputValue::Text(value),
            ) => {
                value.as_str().chars().count() <= max_length.value() as usize
                    && (*multiline
                        || !value
                            .as_str()
                            .contains(['\r', '\n', '\u{2028}', '\u{2029}']))
            }
            (Self::Number { min, max, .. }, TaskInputValue::Number(value)) => {
                value.value() >= min.value() && value.value() <= max.value()
            }
            (Self::Boolean { .. }, TaskInputValue::Boolean(_)) => true,
            (Self::Choice { options, .. }, TaskInputValue::Text(value)) => options
                .items()
                .iter()
                .any(|option| option.as_str() == value.as_str()),
            _ => false,
        }
    }
}
