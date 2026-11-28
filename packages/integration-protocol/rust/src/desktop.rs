use crate::bounded::{Fraction, Id, Integer, List, Text};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Point {
    pub x: Fraction,
    pub y: Fraction,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum ActionTarget {
    Point { point: Point },
    Element { handle: Id },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum MouseButton {
    Left,
    Right,
    Middle,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum Modifier {
    Command,
    Control,
    Alt,
    Shift,
}

/// Portable names are translated by the adapter, never native key codes.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum Key {
    A,
    B,
    C,
    D,
    E,
    F,
    G,
    H,
    I,
    J,
    K,
    L,
    M,
    N,
    O,
    P,
    Q,
    R,
    S,
    T,
    U,
    V,
    W,
    X,
    Y,
    Z,
    Digit0,
    Digit1,
    Digit2,
    Digit3,
    Digit4,
    Digit5,
    Digit6,
    Digit7,
    Digit8,
    Digit9,
    Enter,
    Tab,
    Escape,
    Space,
    Backspace,
    Delete,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    ArrowDown,
    Home,
    End,
    PageUp,
    PageDown,
    Minus,
    Equal,
    BracketLeft,
    BracketRight,
    Backslash,
    Semicolon,
    Quote,
    Comma,
    Period,
    Slash,
    Backquote,
    F1,
    F2,
    F3,
    F4,
    F5,
    F6,
    F7,
    F8,
    F9,
    F10,
    F11,
    F12,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum ActionFamily {
    Click,
    Text,
    Key,
    Scroll,
    Drag,
    Focus,
    Wait,
    Copy,
    Paste,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum DesktopOperation {
    Click {
        target: ActionTarget,
        button: MouseButton,
        count: Integer<1, 3>,
    },
    Text {
        value: Text<1, 4096>,
    },
    Key {
        key: Key,
        modifiers: List<Modifier, 0, 4>,
    },
    Scroll {
        target: ActionTarget,
        x: Integer<-1200, 1200>,
        y: Integer<-1200, 1200>,
    },
    Drag {
        start: Point,
        end: Point,
        #[serde(rename = "durationMs")]
        duration_ms: Integer<50, 1000>,
    },
    Focus {
        #[serde(rename = "surfaceId")]
        surface_id: Id,
    },
    Wait {
        #[serde(rename = "durationMs")]
        duration_ms: Integer<0, 1000>,
    },
    Copy {},
    Paste {
        #[serde(rename = "clipboardRef")]
        clipboard_ref: Id,
    },
}

impl DesktopOperation {
    pub fn family(&self) -> ActionFamily {
        match self {
            Self::Click { .. } => ActionFamily::Click,
            Self::Text { .. } => ActionFamily::Text,
            Self::Key { .. } => ActionFamily::Key,
            Self::Scroll { .. } => ActionFamily::Scroll,
            Self::Drag { .. } => ActionFamily::Drag,
            Self::Focus { .. } => ActionFamily::Focus,
            Self::Wait { .. } => ActionFamily::Wait,
            Self::Copy { .. } => ActionFamily::Copy,
            Self::Paste { .. } => ActionFamily::Paste,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DesktopAction {
    pub id: Id,
    pub task_step_id: Id,
    pub target_role_id: Id,
    pub observation_id: Id,
    pub operation: DesktopOperation,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RuntimeBinding {
    pub actor_id: Id,
    pub workspace_id: Id,
    pub run_id: Id,
    pub session_id: Id,
    pub workflow_version_id: Id,
    pub input_digest: Digest,
    pub runtime_generation: Id,
    pub scope_id: Id,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(transparent)]
pub struct Digest(String);
impl Digest {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}
impl TryFrom<String> for Digest {
    type Error = &'static str;
    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.len() != 64
            || !value
                .bytes()
                .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
        {
            return Err("invalid sha256 digest");
        }
        Ok(Self(value))
    }
}
impl<'de> Deserialize<'de> for Digest {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        Self::try_from(String::deserialize(deserializer)?).map_err(serde::de::Error::custom)
    }
}
impl JsonSchema for Digest {
    fn schema_name() -> String {
        "Digest".into()
    }
    fn json_schema(_: &mut schemars::r#gen::SchemaGenerator) -> schemars::schema::Schema {
        serde_json::from_value(serde_json::json!({"type":"string","pattern":"^[0-9a-f]{64}$"}))
            .unwrap()
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SurfaceGeometry {
    pub width: Integer<1, 16000000>,
    pub height: Integer<1, 16000000>,
    pub scale_milli: Integer<1, 16000>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum ObservationPrivacy {
    Inspected,
    NeedsReview,
    Excluded,
}

/// Native retains pixel buffers and identity proofs outside this wire value.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DesktopObservation {
    pub id: Id,
    pub binding: RuntimeBinding,
    pub context_id: Id,
    pub surface_id: Id,
    pub target_role_id: Id,
    pub geometry: SurfaceGeometry,
    pub image_digest: Digest,
    pub captured_at_ms: Integer<0, 9007199254740991>,
    pub expires_at_ms: Integer<0, 9007199254740991>,
    pub privacy: ObservationPrivacy,
    pub semantic_complete: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StagedBatch {
    pub id: Id,
    pub binding: RuntimeBinding,
    pub observation: DesktopObservation,
    pub task_step_id: Id,
    pub actions: List<DesktopAction, 1, 16>,
    pub expected_result: Text<1, 2048>,
    pub consequence: Text<1, 2048>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum DispatchOutcome {
    Attempted,
    NotAttempted,
    Uncertain,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum EquivalenceBasis {
    SemanticIdentity,
    VisualAnchors,
    HumanRestaged,
}

/// A receipt describes dispatch facts; it is not verification of the task outcome.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DispatchReceipt {
    pub action_id: Id,
    pub action_digest: Digest,
    pub binding: RuntimeBinding,
    pub sequence: Integer<1, 256>,
    pub staged_observation_id: Id,
    pub dispatch_observation_id: Id,
    pub equivalence: EquivalenceBasis,
    pub outcome: DispatchOutcome,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum VerificationBasis {
    SemanticReadback,
    VisualComparison,
    HumanConfirmation,
}
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum VerificationOutcome {
    Verified,
    NotVerified,
    NeedsHuman,
}
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StepVerification {
    pub task_step_id: Id,
    pub action_ids: List<Id, 1, 256>,
    pub observation_ids: List<Id, 1, 16>,
    pub basis: VerificationBasis,
    pub outcome: VerificationOutcome,
}

impl DesktopObservation {
    pub fn validate(&self) -> Result<(), &'static str> {
        let lifetime = self.expires_at_ms.value() - self.captured_at_ms.value();
        if !(1..=5000).contains(&lifetime) {
            return Err("invalid observation lifetime");
        }
        if self.geometry.width.value() * self.geometry.height.value() > 16000000 {
            return Err("surface pixel budget exceeded");
        }
        Ok(())
    }
}
impl StagedBatch {
    pub fn validate(&self) -> Result<(), &'static str> {
        self.observation.validate()?;
        if self.binding != self.observation.binding {
            return Err("observation binding mismatch");
        }
        if self.observation.privacy != ObservationPrivacy::Inspected {
            return Err("observation not reviewed");
        }
        let mut seen = std::collections::HashSet::new();
        for action in self.actions.items() {
            if !seen.insert(action.id) {
                return Err("duplicate action identity");
            }
            if action.task_step_id != self.task_step_id
                || action.observation_id != self.observation.id
                || action.target_role_id != self.observation.target_role_id
            {
                return Err("action grounding mismatch");
            }
            action.validate()?;
        }
        Ok(())
    }
}

impl DesktopAction {
    pub fn validate(&self) -> Result<(), &'static str> {
        if let DesktopOperation::Key { key, modifiers } = &self.operation {
            for (index, modifier) in modifiers.items().iter().enumerate() {
                if modifiers.items()[..index].contains(modifier) {
                    return Err("duplicate key modifier");
                }
            }
            if matches!(key, Key::C | Key::V | Key::X)
                && modifiers
                    .items()
                    .iter()
                    .any(|m| matches!(m, Modifier::Command | Modifier::Control))
            {
                return Err("clipboard chords require an owned clipboard operation");
            }
        }
        Ok(())
    }
}

/// A grounder proposes mechanics or a visual judgment; it cannot mint runtime
/// identities, approval or dispatch authority.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum DesktopDecision {
    Action {
        operation: DesktopOperation,
        consequence: DecisionConsequence,
        explanation: Text<1, 512>,
    },
    ObserveAgain { explanation: Text<1, 512> },
    Verified { explanation: Text<1, 512> },
    Handoff { explanation: Text<1, 512> },
}
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "kebab-case")]
pub enum DecisionConsequence { Ordinary, Confirm }

impl Key {
    /// Keys that insert a character when pressed without a Command/Control
    /// chord. Text is entered with the text operation, never spelled as keys.
    pub fn printable(&self) -> bool {
        matches!(
            self,
            Self::A
                | Self::B
                | Self::C
                | Self::D
                | Self::E
                | Self::F
                | Self::G
                | Self::H
                | Self::I
                | Self::J
                | Self::K
                | Self::L
                | Self::M
                | Self::N
                | Self::O
                | Self::P
                | Self::Q
                | Self::R
                | Self::S
                | Self::T
                | Self::U
                | Self::V
                | Self::W
                | Self::X
                | Self::Y
                | Self::Z
                | Self::Digit0
                | Self::Digit1
                | Self::Digit2
                | Self::Digit3
                | Self::Digit4
                | Self::Digit5
                | Self::Digit6
                | Self::Digit7
                | Self::Digit8
                | Self::Digit9
                | Self::Space
                | Self::Minus
                | Self::Equal
                | Self::BracketLeft
                | Self::BracketRight
                | Self::Backslash
                | Self::Semicolon
                | Self::Quote
                | Self::Comma
                | Self::Period
                | Self::Slash
                | Self::Backquote
        )
    }
}

/// The next move of an instruction-delegated live run. It proposes an ordered
/// batch of mechanics or ends the run; it never carries dispatch authority.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "kebab-case", deny_unknown_fields)]
pub enum DesktopAgentDecision {
    Act {
        narration: Text<1, 512>,
        operations: List<DesktopOperation, 1, 6>,
    },
    ObserveAgain {
        narration: Text<1, 512>,
    },
    Finished {
        answer: Text<1, 4000>,
    },
    Handoff {
        explanation: Text<1, 512>,
    },
}

/// One earlier turn as the runner reports it back: what was proposed and how
/// many operations actually ran before the batch ended.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DesktopAgentTurn {
    pub narration: Text<1, 512>,
    pub operations: List<DesktopOperation, 0, 6>,
    pub completed: Integer<0, 6>,
}

/// Live runs use only pointer, keyboard and wait mechanics; clipboard and
/// focus operations, unchorded printable keys and repeated modifiers are not
/// part of the live vocabulary.
pub fn validate_agent_operation(operation: &DesktopOperation) -> Result<(), &'static str> {
    match operation {
        DesktopOperation::Copy {} | DesktopOperation::Paste { .. } | DesktopOperation::Focus { .. } => {
            Err("operation unavailable to live runs")
        }
        DesktopOperation::Click { target, .. } | DesktopOperation::Scroll { target, .. }
            if !matches!(target, ActionTarget::Point { .. }) =>
        {
            Err("live pointer operations target points")
        }
        DesktopOperation::Key { key, modifiers } => {
            let chord = modifiers
                .items()
                .iter()
                .any(|m| matches!(m, Modifier::Command | Modifier::Control));
            if key.printable() && !chord {
                return Err("printable keys use the text operation");
            }
            for (index, modifier) in modifiers.items().iter().enumerate() {
                if modifiers.items()[..index].contains(modifier) {
                    return Err("duplicate key modifier");
                }
            }
            if chord && matches!(key, Key::C | Key::V | Key::X) {
                return Err("clipboard chords are unavailable");
            }
            Ok(())
        }
        _ => Ok(()),
    }
}

impl DesktopAgentDecision {
    pub fn validate(&self) -> Result<(), &'static str> {
        if let Self::Act { operations, .. } = self {
            operations.items().iter().try_for_each(validate_agent_operation)?;
        }
        Ok(())
    }
}

impl DesktopAgentTurn {
    pub fn validate(&self) -> Result<(), &'static str> {
        if self.completed.value() as usize > self.operations.items().len() {
            return Err("more operations completed than proposed");
        }
        self.operations.items().iter().try_for_each(validate_agent_operation)
    }
}
