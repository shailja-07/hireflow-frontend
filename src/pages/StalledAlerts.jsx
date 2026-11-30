
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Clock,
  BriefcaseBusiness,
  UserRound,
  CheckCircle2,
  Filter
} from "lucide-react";

import api from "../services/api";
import "./StalledAlerts.css";

const STAGES = ["APPLIED", "SCREENING", "INTERVIEW", "OFFER"];

function StalledAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dismissingId, setDismissingId] = useState(null);
  const [success, setSuccess] = useState("");

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const params = stage ? { stage } : {};

      const [alertsResponse, countResponse] = await Promise.all([
        api.get("/alerts/stalled", { params }),
        api.get("/alerts/count")
      ]);

      setAlerts(alertsResponse.data.data.alerts || []);
      setCount(countResponse.data.data.count || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load stalled application alerts."
      );
    } finally {
      setLoading(false);
    }
  }, [stage]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleDismiss = async (applicationId) => {
    try {
      setDismissingId(applicationId);
      setError("");
      setSuccess("");

      await api.post(`/alerts/${applicationId}/dismiss`);

      setSuccess("Alert dismissed successfully.");
      await fetchAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to dismiss this alert."
      );
    } finally {
      setDismissingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <div>
          <div className="alerts-eyebrow">
            RECRUITMENT MONITORING
          </div>

          <h1>Stalled Applications</h1>

          <p>
            Track applications that have remained in the same
            recruitment stage for more than 10 days.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchAlerts}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="alert-summary">
        <div className="summary-icon">
          <AlertTriangle size={23} />
        </div>

        <div>
          <span>Active stalled alerts</span>
          <strong>{count}</strong>
        </div>
      </div>

      <div className="alerts-toolbar">
        <div className="filter-label">
          <Filter size={17} />
          Filter by stage
        </div>

        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option value="">All stages</option>

          {STAGES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="alert-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="alert-message success-message">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      {loading ? (
        <div className="alerts-state">
          <RefreshCw className="loading-icon" size={25} />
          <p>Loading alerts...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="alerts-state empty-state">
          <CheckCircle2 size={40} />
          <h3>No stalled applications</h3>
          <p>
            There are no active stalled alerts for this filter.
          </p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <article
              className="alert-card"
              key={alert.application_id}
            >
              <div className="alert-card-top">
                <div className="candidate-info">
                  <div className="candidate-avatar">
                    <UserRound size={21} />
                  </div>

                  <div>
                    <h3>{alert.candidate_name}</h3>
                    <p>{alert.candidate_email}</p>
                  </div>
                </div>

                <span className="stalled-badge">
                  <AlertTriangle size={14} />
                  {alert.stalled_days} days stalled
                </span>
              </div>

              <div className="alert-details">
                <div>
                  <BriefcaseBusiness size={17} />
                  <span>{alert.job_title}</span>
                </div>

                <div>
                  <Clock size={17} />
                  <span>
                    Stage entered: {formatDate(alert.stage_changed_at)}
                  </span>
                </div>
              </div>

              <div className="alert-card-footer">
                <div>
                  <span className="stage-label">CURRENT STAGE</span>
                  <span className="stage-badge">
                    {alert.stage}
                  </span>
                </div>

                <button
                  className="dismiss-button"
                  onClick={() => handleDismiss(alert.application_id)}
                  disabled={dismissingId === alert.application_id}
                >
                  {dismissingId === alert.application_id
                    ? "Dismissing..."
                    : "Dismiss alert"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default StalledAlerts;
