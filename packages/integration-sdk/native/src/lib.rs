//! Typed workflow API operations for native integrations. Authentication and local
//! approval remain the caller's responsibility; no credential or permission cache.
#[rustfmt::skip]
mod generated;
pub use generated::*;
pub use uuid::Uuid;

use reqwest::{
    Url,
    header::{AUTHORIZATION, HeaderValue},
    redirect::Policy,
};
use serde::{Deserialize, Deserializer, Serialize, Serializer};
use std::{fmt, time::Duration};

pub const MAX_REQUEST_BYTES: usize = 1_048_576;
pub const MAX_RESPONSE_BYTES: usize = 1_048_576;

/// GraphQL input omission and explicit null have different meanings.
#[derive(Debug, Clone, PartialEq)]
pub enum Input<T> {
    Missing,
    Null,
    Value(T),
}
impl<T> Default for Input<T> {
    fn default() -> Self {
        Self::Missing
    }
}
impl<T> Input<T> {
    pub fn is_missing(&self) -> bool {
        matches!(self, Self::Missing)
    }
}
impl<T: Serialize> Serialize for Input<T> {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        match self {
            Self::Value(value) => value.serialize(serializer),
            Self::Null => serializer.serialize_none(),
            Self::Missing => Err(serde::ser::Error::custom(
                "Omitted input cannot be serialized as a value",
            )),
        }
    }
}
impl<'de, T: Deserialize<'de>> Deserialize<'de> for Input<T> {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        Ok(match Option::<T>::deserialize(deserializer)? {
            Some(value) => Self::Value(value),
            None => Self::Null,
        })
    }
}
fn present<'de, D: Deserializer<'de>, T: Deserialize<'de>>(
    deserializer: D,
) -> Result<Option<T>, D::Error> {
    Option::deserialize(deserializer)
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ClientError {
    InvalidEndpoint,
    InvalidAuthorization,
    RequestTooLarge,
    ResponseTooLarge,
    Transport,
    Http,
    InvalidResponse,
    Graphql,
}
impl fmt::Display for ClientError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(match self {
            Self::InvalidEndpoint => "The API endpoint is invalid",
            Self::InvalidAuthorization => "The API authorization is invalid",
            Self::RequestTooLarge => "The API request exceeds its size limit",
            Self::ResponseTooLarge => "The API response exceeds its size limit",
            Self::Transport => "The API request could not be completed",
            Self::Http => "The API server rejected the request",
            Self::InvalidResponse => "The API response is invalid",
            Self::Graphql => "The API operation was rejected",
        })
    }
}
impl std::error::Error for ClientError {}

pub struct NativeClient {
    endpoint: Url,
    client: reqwest::Client,
}
impl NativeClient {
    pub fn new(endpoint: &str) -> Result<Self, ClientError> {
        let endpoint = Url::parse(endpoint).map_err(|_| ClientError::InvalidEndpoint)?;
        let loopback = matches!(
            endpoint.host_str(),
            Some("localhost" | "127.0.0.1" | "[::1]")
        );
        if (endpoint.scheme() != "https" && !(endpoint.scheme() == "http" && loopback))
            || !endpoint.username().is_empty()
            || endpoint.password().is_some()
            || endpoint.fragment().is_some()
            || endpoint.query().is_some()
            || endpoint.path() != "/graphql"
        {
            return Err(ClientError::InvalidEndpoint);
        }
        let client = reqwest::Client::builder()
            .redirect(Policy::none())
            .timeout(Duration::from_secs(30))
            .build()
            .map_err(|_| ClientError::Transport)?;
        Ok(Self { endpoint, client })
    }
    /// The host supplies a freshly verified token for this invocation. Dropping
    /// this future cancels its IO; the host must still fence late publications.
    pub async fn execute(&self, request: &Request, token: &str) -> Result<Response, ClientError> {
        if token.is_empty() {
            return Err(ClientError::InvalidAuthorization);
        }
        let mut authorization = HeaderValue::from_str(&format!("Bearer {token}"))
            .map_err(|_| ClientError::InvalidAuthorization)?;
        authorization.set_sensitive(true);
        let body = serde_json::to_vec(&request.body().map_err(|_| ClientError::InvalidResponse)?)
            .map_err(|_| ClientError::InvalidResponse)?;
        if body.len() > MAX_REQUEST_BYTES {
            return Err(ClientError::RequestTooLarge);
        }
        let mut response = self
            .client
            .post(self.endpoint.clone())
            .header(AUTHORIZATION, authorization)
            .header(reqwest::header::CONTENT_TYPE, "application/json")
            .body(body)
            .send()
            .await
            .map_err(|_| ClientError::Transport)?;
        if !response.status().is_success() {
            return Err(ClientError::Http);
        }
        if response
            .content_length()
            .is_some_and(|length| length > MAX_RESPONSE_BYTES as u64)
        {
            return Err(ClientError::ResponseTooLarge);
        }
        let mut bytes = Vec::new();
        while let Some(chunk) = response.chunk().await.map_err(|_| ClientError::Transport)? {
            if chunk.len() > MAX_RESPONSE_BYTES - bytes.len() {
                return Err(ClientError::ResponseTooLarge);
            }
            bytes.extend_from_slice(&chunk);
        }
        let mut envelope: serde_json::Map<String, serde_json::Value> =
            serde_json::from_slice(&bytes).map_err(|_| ClientError::InvalidResponse)?;
        if envelope.contains_key("errors") {
            return Err(ClientError::Graphql);
        }
        let data = envelope
            .remove("data")
            .filter(|data| data.is_object())
            .ok_or(ClientError::InvalidResponse)?;
        request
            .response(data)
            .map_err(|_| ClientError::InvalidResponse)
    }
}
