use caleana_workflow_protocol::desktop::*;
fn main() {
    println!(
        "{}",
        serde_json::json!({
            "desktop-decision": schemars::schema_for!(DesktopDecision),
            "desktop-agent-decision": schemars::schema_for!(DesktopAgentDecision),
            "desktop-agent-turn": schemars::schema_for!(DesktopAgentTurn),
            "desktop-action": schemars::schema_for!(DesktopAction),
            "desktop-observation": schemars::schema_for!(DesktopObservation),
            "staged-batch": schemars::schema_for!(StagedBatch),
            "dispatch-receipt": schemars::schema_for!(DispatchReceipt),
            "step-verification": schemars::schema_for!(StepVerification),
            "capture-admission-receipt": schemars::schema_for!(caleana_workflow_protocol::upload::CaptureAdmissionReceipt),
            "capture-admission": schemars::schema_for!(caleana_workflow_protocol::upload::CaptureAdmission),
            "task-input-value": schemars::schema_for!(caleana_workflow_protocol::task::TaskInputValue),
            "task-analysis-intent": schemars::schema_for!(caleana_workflow_protocol::analysis::TaskAnalysisIntent),
            "task-analysis-pending": schemars::schema_for!(caleana_workflow_protocol::analysis::TaskAnalysisPending),
            "task-analysis-candidate": schemars::schema_for!(caleana_workflow_protocol::analysis::TaskAnalysisCandidate),
            "task-analysis-proposal": schemars::schema_for!(caleana_workflow_protocol::proposal::TaskAnalysisProposal),
            "task-publication-rejection": schemars::schema_for!(caleana_workflow_protocol::revision::TaskPublicationRejection),
            "task-publication-resolution": schemars::schema_for!(caleana_workflow_protocol::revision::TaskPublicationResolution),
            "task-publication-receipt": schemars::schema_for!(caleana_workflow_protocol::revision::TaskPublicationReceipt),
            "recording-authoring-context": schemars::schema_for!(caleana_workflow_protocol::revision::RecordingAuthoringContext),
            "task-revision-intent": schemars::schema_for!(caleana_workflow_protocol::revision::TaskRevisionIntent),
            "desktop-task-definition": schemars::schema_for!(caleana_workflow_protocol::task::DesktopTaskDefinition),
            "recording-manifest": schemars::schema_for!(caleana_workflow_protocol::evidence::RecordingManifest)
        })
    );
}
