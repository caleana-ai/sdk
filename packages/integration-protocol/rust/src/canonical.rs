use crate::validation::{ContractError, Validate, decode};
use serde::{Serialize, de::DeserializeOwned};

/// Canonical bytes are hash input, never authority. Decode before canonicalizing
/// so ambiguous JSON cannot acquire an approval hash through lossy parsing.
pub fn canonical<T: DeserializeOwned + Serialize + Validate>(
    wire: &[u8],
) -> Result<Vec<u8>, ContractError> {
    let value: T = decode(wire)?;
    serde_jcs::to_vec(&value).map_err(|_| ContractError::InvalidShape)
}

/// The commitment omits exactly its own digest. Scope, privacy declarations,
/// exclusions, gaps and all metadata remain part of the committed payload.
pub fn recording_manifest_payload(wire: &[u8]) -> Result<Vec<u8>, ContractError> {
    let manifest: crate::evidence::RecordingManifest = decode(wire)?;
    let mut value = serde_json::to_value(manifest).map_err(|_| ContractError::InvalidShape)?;
    value
        .as_object_mut()
        .ok_or(ContractError::InvalidShape)?
        .remove("manifestDigest");
    serde_jcs::to_vec(&value).map_err(|_| ContractError::InvalidShape)
}
