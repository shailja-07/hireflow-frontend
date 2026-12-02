
const runPipelineAction = async (application, action) => {
  const labels = {
    advance: "advance this application to the next stage",
    reject: "reject this application",
    reinstate: "reinstate this application to its previous stage"
  };

  if (!window.confirm(`Are you sure you want to ${labels[action]}?`)) {
    return;
  }

  setBusy(true);
  setError("");

  try {
    let response;

    if (action === "advance") {
      response = await api.post(
        `/pipeline/applications/${application.id}/advance`
      );
    } else if (action === "reject") {
      response = await api.post(
        `/pipeline/applications/${application.id}/reject`,
        { reason: "" }
      );
    } else {
      response = await api.post(
        `/pipeline/applications/${application.id}/reinstate`
      );
    }

    const updatedApplication = response.data.data;

    if (!updatedApplication?.newStage) {
      throw new Error(
        "The server did not return the updated application stage."
      );
    }

    // Immediately update the visible application.
    setApplications((current) =>
  current.map((item) =>
    String(item.id) === String(application.id)
      ? {
          ...item,
          stage: updatedApplication.newStage,
          stage_changed_at:
            updatedApplication.stageChangedAt,
          updated_at: updatedApplication.updatedAt,
          rejected_from_stage:
  action === "reject"
    ? updatedApplication.rejectedFromStage
    : null
        }
      : item
  )
);

    // Reload the list to verify the persisted database value.
    await loadApplications();

    const actionMessages = {
      advance: `Application advanced to ${updatedApplication.newStage}.`,
      reject: "Application rejected successfully.",
      reinstate: `Application reinstated to ${updatedApplication.newStage}.`
    };

    showNotice(actionMessages[action]);

  } catch (err) {
    setError(
      getError(err, "Unable to update application stage.")
    );

    // Recover the latest server state after an error.
    await loadApplications();
  } finally {
    setBusy(false);
  }
};
