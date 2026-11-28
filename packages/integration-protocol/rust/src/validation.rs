use crate::desktop::{
    DesktopAction, DesktopObservation, DispatchReceipt, StagedBatch, StepVerification,
};
use serde::de::DeserializeOwned;

#[derive(Debug, PartialEq)]
pub enum ContractError {
    InvalidShape,
    InvalidReference,
}

pub trait Validate {
    fn validate_contract(&self) -> Result<(), &'static str>;
}
impl Validate for crate::revision::TaskPublicationReceipt {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}
impl Validate for crate::revision::TaskPublicationRejection {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}
impl Validate for crate::revision::TaskPublicationResolution {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}
impl Validate for crate::revision::TaskRevisionIntent {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for crate::proposal::TaskAnalysisProposal {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for crate::analysis::TaskAnalysisIntent {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for crate::analysis::TaskAnalysisCandidate {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for DesktopAction {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for DesktopObservation {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for StagedBatch {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
impl Validate for DispatchReceipt {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}
impl Validate for StepVerification {
    fn validate_contract(&self) -> Result<(), &'static str> {
        let actions = self
            .action_ids
            .items()
            .iter()
            .collect::<std::collections::HashSet<_>>();
        let observations = self
            .observation_ids
            .items()
            .iter()
            .collect::<std::collections::HashSet<_>>();
        if actions.len() != self.action_ids.items().len()
            || observations.len() != self.observation_ids.items().len()
        {
            return Err("duplicate verification references");
        }
        Ok(())
    }
}

/// Structural and relational validation must precede use of untrusted wire data.
/// Errors never echo source text, paths, or sensitive action arguments.
pub fn decode<T: DeserializeOwned + Validate>(bytes: &[u8]) -> Result<T, ContractError> {
    if bytes.len() > 1048576 {
        return Err(ContractError::InvalidShape);
    }
    let value: T = serde_json::from_slice(bytes).map_err(|_| ContractError::InvalidShape)?;
    value
        .validate_contract()
        .map_err(|_| ContractError::InvalidReference)?;
    Ok(value)
}

impl Validate for crate::evidence::RecordingManifest {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}

impl Validate for crate::task::DesktopTaskDefinition {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}

impl Validate for crate::upload::CaptureAdmission {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}

impl Validate for crate::upload::CaptureAdmissionReceipt {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}

impl Validate for crate::analysis::TaskAnalysisPending {
    fn validate_contract(&self) -> Result<(), &'static str> {
        Ok(())
    }
}

impl Validate for crate::desktop::DesktopAgentDecision {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}

impl Validate for crate::desktop::DesktopAgentTurn {
    fn validate_contract(&self) -> Result<(), &'static str> {
        self.validate()
    }
}
