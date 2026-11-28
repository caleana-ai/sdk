use caleana_integration_sdk::{
    ClientError, Input, MAX_RESPONSE_BYTES, NativeClient, Request, Response,
};
use serde_json::{Value, json};
use std::{
    io::{Read, Write},
    net::TcpListener,
    sync::mpsc,
    thread,
};

const ID: &str = "10000000-0000-4000-8000-000000000001";
fn request(name: &str, variables: Value) -> Request {
    serde_json::from_value(json!({"operationName": name, "variables": variables})).unwrap()
}

fn server(
    status: &str,
    headers: &str,
    body: Vec<u8>,
) -> (
    String,
    mpsc::Receiver<(String, Value)>,
    thread::JoinHandle<()>,
) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let address = listener.local_addr().unwrap();
    let (send, receive) = mpsc::channel();
    let status = status.to_owned();
    let headers = headers.to_owned();
    let task = thread::spawn(move || {
        let (mut stream, _) = listener.accept().unwrap();
        stream
            .set_read_timeout(Some(std::time::Duration::from_secs(5)))
            .unwrap();
        let mut bytes = Vec::new();
        let mut buffer = [0; 4096];
        let boundary = loop {
            let length = stream.read(&mut buffer).unwrap();
            assert_ne!(length, 0);
            bytes.extend_from_slice(&buffer[..length]);
            if let Some(index) = bytes.windows(4).position(|slice| slice == b"\r\n\r\n") {
                break index + 4;
            }
        };
        let head = String::from_utf8(bytes[..boundary].to_vec()).unwrap();
        let content_length: usize = head
            .lines()
            .find_map(|line| {
                line.to_lowercase()
                    .strip_prefix("content-length:")
                    .map(|value| value.trim().parse().unwrap())
            })
            .unwrap();
        while bytes.len() < boundary + content_length {
            let length = stream.read(&mut buffer).unwrap();
            assert_ne!(length, 0);
            bytes.extend_from_slice(&buffer[..length]);
        }
        send.send((
            head,
            serde_json::from_slice(&bytes[boundary..boundary + content_length]).unwrap(),
        ))
        .unwrap();
        if headers.contains("Transfer-Encoding: chunked") {
            let response = format!("HTTP/1.1 {status}\r\nConnection: close\r\n{headers}\r\n");
            let _ = stream.write_all(response.as_bytes());
            let _ = write!(stream, "{:x}\r\n", body.len());
            let _ = stream.write_all(&body);
            let _ = stream.write_all(b"\r\n0\r\n\r\n");
        } else {
            let response = format!(
                "HTTP/1.1 {status}\r\nConnection: close\r\nContent-Length: {}\r\n{headers}\r\n",
                body.len()
            );
            let _ = stream.write_all(response.as_bytes());
            let _ = stream.write_all(&body);
        }
    });
    (format!("http://{address}/graphql"), receive, task)
}

#[test]
fn operation_and_input_admission_is_closed_and_typed() {
    for bad in [
        json!({"operationName":"Arbitrary","variables":{}}),
        json!({"operationName":"WorkflowVersion","variables":{}}),
        json!({"operationName":"WorkflowVersion","variables":{"id":"not-uuid"}}),
        json!({"operationName":"WorkflowVersion","variables":{"id":ID,"extra":1}}),
        json!({"operationName":"FinishWorkflowRun","variables":{"input":{"pStatus":"invented"}}}),
        json!({"operationName":"FinishWorkflowRun","variables":{"input":{"pVerifiedSteps":1.5}}}),
        json!({"operationName":"WorkflowWorkspaces","variables":{},"query":"malicious"}),
    ] {
        assert!(serde_json::from_value::<Request>(bad).is_err());
    }
}

#[test]
fn optional_input_distinguishes_omitted_null_and_values() {
    let omitted = request(
        "CreateWorkflowSession",
        json!({"input":{"pWorkspaceId":ID}}),
    );
    let null = request(
        "CreateWorkflowSession",
        json!({"input":{"pWorkspaceId":ID,"pWorkflowId":null}}),
    );
    let value = request(
        "CreateWorkflowSession",
        json!({"input":{"pWorkspaceId":ID,"pWorkflowId":ID,"clientMutationId":""}}),
    );
    assert!(
        serde_json::to_value(omitted).unwrap()["variables"]["input"]
            .get("pWorkflowId")
            .is_none()
    );
    assert!(
        serde_json::to_value(null).unwrap()["variables"]["input"]
            .get("pWorkflowId")
            .unwrap()
            .is_null()
    );
    assert_eq!(
        serde_json::to_value(value).unwrap()["variables"]["input"]["clientMutationId"],
        ""
    );
    assert_eq!(
        serde_json::from_value::<Input<bool>>(json!(false)).unwrap(),
        Input::Value(false)
    );
    assert_eq!(
        serde_json::from_value::<Input<i32>>(json!(0)).unwrap(),
        Input::Value(0)
    );
}

#[test]
fn endpoint_requires_https_or_exact_loopback_and_no_embedded_credentials() {
    for endpoint in [
        "http://example.com/graphql",
        "https://user:secret@example.com/graphql",
        "https://example.com/other",
        "https://example.com/graphql?token=secret",
        "https://example.com/graphql#fragment",
        "file:///graphql",
    ] {
        assert!(NativeClient::new(endpoint).is_err());
    }
    for endpoint in [
        "https://example.com/graphql",
        "http://localhost:1234/graphql",
        "http://127.0.0.1:1234/graphql",
        "http://[::1]:1234/graphql",
    ] {
        assert!(NativeClient::new(endpoint).is_ok());
    }
}

#[tokio::test]
async fn real_known_request_has_exact_owned_document_and_fresh_authorization() {
    let expected = json!({"authorizeWorkflowRun":true,"__typename":"Query"});
    let (endpoint, received, task) = server(
        "200 OK",
        "Content-Type: application/json\r\n",
        serde_json::to_vec(&json!({"data":expected})).unwrap(),
    );
    let response = NativeClient::new(&endpoint)
        .unwrap()
        .execute(
            &request("WorkflowRunAuthority", json!({"id":ID,"environmentId":ID})),
            "fresh-token",
        )
        .await
        .unwrap();
    assert!(matches!(response, Response::WorkflowRunAuthority(_)));
    assert_eq!(response.into_data().unwrap(), expected);
    let (headers, body) = received.recv().unwrap();
    task.join().unwrap();
    assert!(
        headers
            .to_lowercase()
            .contains("authorization: bearer fresh-token")
    );
    assert_eq!(body["operationName"], "WorkflowRunAuthority");
    assert_eq!(body["variables"], json!({"id":ID,"environmentId":ID}));
    assert!(
        body["query"]
            .as_str()
            .unwrap()
            .contains("authorizeWorkflowRun(pId: $id, pEnvironmentId: $environmentId)")
    );
}

#[tokio::test]
async fn selected_response_fields_preserve_null_false_zero_empty_and_nested_json() {
    let expected = json!({"__typename":"Query","workflowVersion":{"__typename":"WorkflowVersion","id":ID,"workspaceId":ID,"revision":3,"definition":{"zero":0,"false":false,"empty":"","null":null,"nested":[{"field":"value"}]}}});
    let (endpoint, received, task) = server(
        "200 OK",
        "",
        serde_json::to_vec(&json!({"data":expected})).unwrap(),
    );
    let result = NativeClient::new(&endpoint)
        .unwrap()
        .execute(&request("WorkflowVersion", json!({"id":ID})), "token")
        .await
        .unwrap();
    assert_eq!(result.into_data().unwrap(), expected);
    received.recv().unwrap();
    task.join().unwrap();
}

#[tokio::test]
async fn rejects_malformed_graphql_partial_errors_and_incomplete_selected_data_without_leaks() {
    for body in [
        b"not-json".to_vec(),
        serde_json::to_vec(
            &json!({"data":{"__typename":"Query","authorizeWorkflowRun":true},"errors":[]}),
        )
        .unwrap(),
        serde_json::to_vec(
            &json!({"data":{"authorizeWorkflowRun":true},"errors":[{"message":"private-token"}]}),
        )
        .unwrap(),
        serde_json::to_vec(&json!({"data":{"__typename":"Query"}})).unwrap(),
        serde_json::to_vec(&json!({"data":{"__typename":"Query","authorizeWorkflowRun":"yes"}}))
            .unwrap(),
        serde_json::to_vec(&json!({"data":{"authorizeWorkflowRun":false},"errors":null})).unwrap(),
    ] {
        let (endpoint, received, task) = server("200 OK", "", body);
        let error = NativeClient::new(&endpoint)
            .unwrap()
            .execute(
                &request("WorkflowRunAuthority", json!({"id":ID,"environmentId":ID})),
                "private-token",
            )
            .await
            .unwrap_err();
        assert!(matches!(
            error,
            ClientError::InvalidResponse | ClientError::Graphql
        ));
        assert!(!error.to_string().contains("private-token"));
        received.recv().unwrap();
        task.join().unwrap();
    }
}

#[tokio::test]
async fn redirects_and_non_success_responses_are_rejected_without_following() {
    for status in ["302 Found", "401 Unauthorized", "500 Server Error"] {
        let (endpoint, received, task) = server(
            status,
            "Location: https://example.invalid/graphql\r\n",
            b"private-token".to_vec(),
        );
        let error = NativeClient::new(&endpoint)
            .unwrap()
            .execute(&request("WorkflowWorkspaces", json!({})), "private-token")
            .await
            .unwrap_err();
        assert_eq!(error, ClientError::Http);
        received.recv().unwrap();
        task.join().unwrap();
    }
}

#[tokio::test]
async fn enforces_body_limits_and_header_validation() {
    let client = NativeClient::new("http://127.0.0.1:1/graphql").unwrap();
    assert_eq!(
        client
            .execute(
                &request("WorkflowWorkspaces", json!({})),
                "bad\r\nAuthorization: leak"
            )
            .await
            .unwrap_err(),
        ClientError::InvalidAuthorization
    );
    let oversized = request(
        "CancelWorkflowRun",
        json!({"input":{"clientMutationId":"x".repeat(1_048_577)}}),
    );
    assert_eq!(
        client.execute(&oversized, "token").await.unwrap_err(),
        ClientError::RequestTooLarge
    );
    let (endpoint, received, task) = server("200 OK", "", vec![b' '; MAX_RESPONSE_BYTES + 1]);
    assert_eq!(
        NativeClient::new(&endpoint)
            .unwrap()
            .execute(&request("WorkflowWorkspaces", json!({})), "token")
            .await
            .unwrap_err(),
        ClientError::ResponseTooLarge
    );
    received.recv().unwrap();
    task.join().unwrap();
    let (endpoint, received, task) = server(
        "200 OK",
        "Transfer-Encoding: chunked\r\n",
        vec![b' '; MAX_RESPONSE_BYTES + 1],
    );
    assert_eq!(
        NativeClient::new(&endpoint)
            .unwrap()
            .execute(&request("WorkflowWorkspaces", json!({})), "token")
            .await
            .unwrap_err(),
        ClientError::ResponseTooLarge
    );
    received.recv().unwrap();
    task.join().unwrap();
}

#[tokio::test]
async fn all_seventeen_selected_operations_roundtrip_their_actual_graphql_shapes() {
    let timestamp = "2026-11-05T00:00:00Z";
    let version =
        json!({"__typename":"WorkflowVersion","id":ID,"revision":1,"definition":{"steps":[]}});
    let workflow = json!({"__typename":"Workflow","id":ID,"workspaceId":ID,"name":"","description":"","currentVersionId":null,"version":version});
    let receipt = json!({"__typename":"WorkflowRun","id":ID,"workspaceId":ID,"workflowVersionId":ID,"effectiveStatus":"verified","verifiedSteps":0,"createdAt":timestamp,"expiresAt":timestamp,"version":{"__typename":"WorkflowVersion","revision":1,"workflow":{"__typename":"Workflow","name":""}}});
    let summary = json!({"__typename":"WorkflowSession","id":ID,"workspaceId":ID,"title":"","workflowId":null,"updatedAt":timestamp});
    let page = json!({"__typename":"PageInfo","hasNextPage":false,"endCursor":null});
    let mutation = |field: &str, payload_type: &str, result: Value| {
        let mut root = json!({"__typename":"Mutation"});
        root[field] = json!({"__typename":payload_type,"result":result});
        root
    };
    let cases = vec![
        (
            "WorkflowWorkspaces",
            json!({}),
            json!({"__typename":"Query","currentUser":{"__typename":"User","id":ID,"defaultWorkspace":null},"workspaces":{"__typename":"WorkspaceConnection","nodes":[{"__typename":"Workspace","id":ID,"name":""}]}}),
        ),
        (
            "WorkflowLibrary",
            json!({"workspaceId":ID}),
            json!({"__typename":"Query","workflows":{"__typename":"WorkflowConnection","nodes":[workflow.clone()]},"workflowRuns":{"__typename":"WorkflowRunConnection","nodes":[receipt.clone()]}}),
        ),
        (
            "WorkflowVersion",
            json!({"id":ID}),
            json!({"__typename":"Query","workflowVersion":{"__typename":"WorkflowVersion","id":ID,"workspaceId":ID,"revision":1,"definition":{"steps":[]}}}),
        ),
        (
            "PrepareWorkflowRun",
            json!({"input":{"pId":ID,"pEnvironmentId":ID,"pVersionId":ID,"pSessionId":null,"pCommitment":"digest"}}),
            mutation(
                "prepareWorkflowRun",
                "PrepareWorkflowRunPayload",
                json!({"__typename":"WorkflowRun","id":ID,"expiresAt":timestamp}),
            ),
        ),
        (
            "ClaimWorkflowRun",
            json!({"input":{"pId":ID,"pEnvironmentId":ID,"pCommitment":"digest"}}),
            mutation(
                "claimWorkflowRun",
                "ClaimWorkflowRunPayload",
                json!({"__typename":"WorkflowRun","id":ID,"expiresAt":timestamp}),
            ),
        ),
        (
            "CancelWorkflowRun",
            json!({"input":{"pId":ID}}),
            mutation(
                "cancelWorkflowRun",
                "CancelWorkflowRunPayload",
                json!({"__typename":"WorkflowRun","id":ID,"status":"cancel_requested"}),
            ),
        ),
        (
            "WorkflowRunRecovery",
            json!({"id":ID}),
            json!({"__typename":"Query","workflowRun":{"__typename":"WorkflowRun","id":ID,"workspaceId":ID,"sessionId":null,"environmentId":ID,"status":"indeterminate"}}),
        ),
        (
            "FinishWorkflowRun",
            json!({"input":{"pId":ID,"pEnvironmentId":ID,"pCommitment":"digest","pStatus":"verified","pVerifiedSteps":0}}),
            mutation(
                "finishWorkflowRun",
                "FinishWorkflowRunPayload",
                json!({"__typename":"WorkflowRun","id":ID,"verifiedSteps":0,"status":"verified"}),
            ),
        ),
        (
            "WorkflowRunAuthority",
            json!({"id":ID,"environmentId":ID}),
            json!({"__typename":"Query","authorizeWorkflowRun":false}),
        ),
        (
            "RegisterWorkflowEnvironment",
            json!({"input":{"pWorkspaceId":ID,"pInstallationId":ID}}),
            mutation(
                "registerWorkflowEnvironment",
                "RegisterWorkflowEnvironmentPayload",
                json!({"__typename":"WorkflowEnvironment","id":ID,"workspaceId":ID,"ownerUserId":ID,"revokedAt":null}),
            ),
        ),
        (
            "RevokeWorkflowEnvironment",
            json!({"input":{"pId":ID}}),
            mutation(
                "revokeWorkflowEnvironment",
                "RevokeWorkflowEnvironmentPayload",
                json!({"__typename":"WorkflowEnvironment","id":ID,"revokedAt":timestamp}),
            ),
        ),
        (
            "WorkflowAuthoringAllowed",
            json!({"workspaceId":ID}),
            json!({"__typename":"Query","workflowAuthoringAllowed":false}),
        ),
        (
            "RecentWorkflowSessions",
            json!({"workspaceId":ID,"after":null}),
            json!({"__typename":"Query","workflowSessions":{"__typename":"WorkflowSessionConnection","nodes":[summary.clone()],"pageInfo":page.clone()}}),
        ),
        (
            "WorkflowSessionDetail",
            json!({"id":ID}),
            json!({"__typename":"Query","workflowSession":{"__typename":"WorkflowSession","id":ID,"workspaceId":ID,"title":"","workflowId":null,"updatedAt":timestamp,"workflow":workflow},"workflowRuns":{"__typename":"WorkflowRunConnection","nodes":[receipt],"pageInfo":page}}),
        ),
        (
            "CreateWorkflowSession",
            json!({"input":{"pWorkspaceId":ID,"pWorkflowId":null}}),
            mutation(
                "createWorkflowSession",
                "CreateWorkflowSessionPayload",
                summary.clone(),
            ),
        ),
        (
            "BindWorkflowSession",
            json!({"input":{"pId":ID,"pWorkflowId":null}}),
            mutation("bindWorkflowSession", "BindWorkflowSessionPayload", summary),
        ),
        (
            "LatestWorkflowAttempt",
            json!({"versionId":ID}),
            json!({"__typename":"Query","latestWorkflowAttempt":{"__typename":"WorkflowRun","id":ID,"status":"verified","effectiveStatus":null,"verifiedSteps":0}}),
        ),
    ];
    assert_eq!(cases.len(), 17);
    for (operation, variables, expected) in cases {
        let request = request(operation, variables.clone());
        let (endpoint, received, task) = server(
            "200 OK",
            "",
            serde_json::to_vec(&json!({"data":expected})).unwrap(),
        );
        let response = NativeClient::new(&endpoint)
            .unwrap()
            .execute(&request, "fresh-token")
            .await
            .unwrap_or_else(|error| panic!("{operation}: {error}"));
        assert_eq!(response.into_data().unwrap(), expected, "{operation}");
        let (_, body) = received.recv().unwrap();
        task.join().unwrap();
        assert_eq!(body["variables"], variables, "{operation}");
        assert_eq!(body["operationName"], operation);
    }
}
