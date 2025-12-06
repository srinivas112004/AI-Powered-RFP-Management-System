import React, { useEffect, useState } from "react";
import api from "../api";

export default function RFPDetails({ rfpId, vendors }) {
  const [rfp, setRfp] = useState(null);
  const [selectedVendorIds, setSelectedVendorIds] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [polling, setPolling] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [notification, setNotification] = useState(null);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    if (!rfpId) return;
    setLoading(true);
    Promise.all([
      api.get(`/rfps/${rfpId}`).then((res) => setRfp(res.data)),
      loadProposals()
    ]).finally(() => setLoading(false));
  }, [rfpId]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const toggleVendor = (id) => {
    setSelectedVendorIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllVendors = () => {
    if (selectedVendorIds.length === vendors.length) {
      setSelectedVendorIds([]);
    } else {
      setSelectedVendorIds(vendors.map(v => v.id));
    }
  };

  const sendRfp = async () => {
    if (!rfpId || selectedVendorIds.length === 0) {
      showNotification("Please select at least one vendor", "error");
      return;
    }
    
    setSending(true);
    try {
      await api.post("/email/send_rfp", {
        rfp_id: rfpId,
        vendor_ids: selectedVendorIds
      });
      showNotification(`RFP sent to ${selectedVendorIds.length} vendor(s) successfully! ✉️`);
      setSelectedVendorIds([]);
    } catch (err) {
      showNotification("Failed to send RFP emails", "error");
    } finally {
      setSending(false);
    }
  };

  const pollInbox = async () => {
    setPolling(true);
    try {
      await api.post("/email/poll_inbox");
      await loadProposals();
      const newProposalsCount = proposals.length;
      showNotification(`Inbox checked! Found ${proposals.length} proposal(s) 📨`);
      // Auto-switch to proposals tab if we have new proposals
      if (proposals.length > 0) {
        setActiveSection("proposals");
      }
    } catch (err) {
      showNotification("Failed to poll inbox", "error");
      console.error("Poll inbox error:", err);
    } finally {
      setPolling(false);
    }
  };

  const loadProposals = async () => {
    if (!rfpId) return;
    try {
      const res = await api.get(`/proposals/by_rfp/${rfpId}`);
      setProposals(res.data);
    } catch (err) {
      console.error("Failed to load proposals", err);
    }
  };

  const runComparison = async () => {
    if (proposals.length < 1) {
      showNotification("Need at least 1 proposal to analyze", "error");
      return;
    }
    
    setComparing(true);
    try {
      const res = await api.post(`/proposals/compare/${rfpId}`);
      setComparison(res.data.comparison);
      showNotification(`AI ${proposals.length === 1 ? 'analysis' : 'comparison'} completed! 🤖`);
    } catch (err) {
      showNotification("Failed to run AI analysis", "error");
      console.error("Comparison error:", err);
    } finally {
      setComparing(false);
    }
  };

  const getScoreColor = (score) => {
    if (!score) return "#999";
    if (score >= 8) return "#10b981";
    if (score >= 6) return "#f59e0b";
    return "#ef4444";
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (Array.isArray(value)) {
      return value.length === 0 ? 'None' : value.join(', ');
    }
    if (typeof value === 'object') {
      return Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ');
    }
    return String(value);
  };

  const formatKey = (key) => {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  };

  if (!rfpId) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No RFP Selected</h3>
          <p>Select an RFP from the list to view its details</p>
        </div>
      </div>
    );
  }

  if (loading || !rfp) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner-large"></div>
          <p>Loading RFP details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="page-header">
        <div>
          <h2 className="page-title">RFP #{rfp.id}: {rfp.title || "Untitled"}</h2>
          <p className="page-subtitle">Complete RFP lifecycle management</p>
        </div>
      </div>

      <div className="section-tabs">
        <button
          className={`section-tab ${activeSection === "overview" ? "active" : ""}`}
          onClick={() => setActiveSection("overview")}
        >
          📊 Overview
        </button>
        <button
          className={`section-tab ${activeSection === "send" ? "active" : ""}`}
          onClick={() => setActiveSection("send")}
        >
          📧 Send RFP
        </button>
        <button
          className={`section-tab ${activeSection === "proposals" ? "active" : ""}`}
          onClick={() => setActiveSection("proposals")}
        >
          📄 Proposals ({proposals.length})
        </button>
        <button
          className={`section-tab ${activeSection === "comparison" ? "active" : ""}`}
          onClick={() => {
            if (proposals.length >= 1) {
              setActiveSection("comparison");
            }
          }}
          disabled={proposals.length < 1}
          title={proposals.length < 1 ? "Need at least 1 proposal to analyze" : proposals.length < 2 ? "Can compare with 2+ proposals" : "Click to view AI analysis"}
        >
          🤖 AI Analysis {proposals.length >= 2 && comparison && "✓"}
        </button>
      </div>

      {activeSection === "overview" && (
        <div className="card">
          <h3>📊 RFP Overview</h3>
          {rfp.structured && (
            <div className="overview-grid">
              {Object.entries(rfp.structured).map(([key, value]) => (
                <div key={key} className="overview-item">
                  <span className="overview-key">{formatKey(key)}</span>
                  <span className="overview-value">{formatValue(value)}</span>
                </div>
              ))}
            </div>
          )}
          {rfp.text && (
            <div className="text-section">
              <h4>📝 Original Request</h4>
              <p className="text-content">{rfp.text}</p>
            </div>
          )}
        </div>
      )}

      {activeSection === "send" && (
        <div className="card">
          <div className="card-header">
            <h3>📧 Send RFP to Vendors</h3>
            {vendors.length > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={selectAllVendors}>
                {selectedVendorIds.length === vendors.length ? "Deselect All" : "Select All"}
              </button>
            )}
          </div>
          
          {vendors.length === 0 ? (
            <div className="alert alert-warning">
              ⚠️ No vendors available. Add vendors first to send RFPs.
            </div>
          ) : (
            <>
              <div className="vendor-selection">
                {vendors.map((v) => (
                  <label key={v.id} className="vendor-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedVendorIds.includes(v.id)}
                      onChange={() => toggleVendor(v.id)}
                    />
                    <div className="vendor-checkbox-content">
                      <span className="vendor-name">{v.name}</span>
                      <span className="vendor-email">{v.email}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="action-bar">
                <div className="selection-count">
                  {selectedVendorIds.length} vendor(s) selected
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={sendRfp}
                  disabled={sending || selectedVendorIds.length === 0}
                >
                  {sending ? (
                    <>
                      <span className="spinner"></span>
                      Sending...
                    </>
                  ) : (
                    "🚀 Send RFP Email"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {activeSection === "proposals" && (
        <div className="card">
          <div className="card-header">
            <h3>📄 Vendor Proposals</h3>
            <div className="button-group">
              <button 
                className="btn btn-secondary" 
                onClick={pollInbox}
                disabled={polling}
              >
                {polling ? (
                  <>
                    <span className="spinner"></span>
                    Checking...
                  </>
                ) : (
                  "📨 Check Email"
                )}
              </button>
              {proposals.length >= 2 && (
                <button 
                  className="btn btn-primary" 
                  onClick={runComparison}
                  disabled={comparing}
                >
                  {comparing ? (
                    <>
                      <span className="spinner"></span>
                      Analyzing...
                    </>
                  ) : (
                    "🤖 AI Compare"
                  )}
                </button>
              )}
            </div>
          </div>

          {proposals.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📥</div>
              <h4>No Proposals Yet</h4>
              <p>Send the RFP to vendors and check your email for responses</p>
            </div>
          ) : (
            <div className="proposals-list">
              {proposals.map((proposal) => (
                <div key={proposal.id} className="proposal-card">
                  <div className="proposal-header">
                    <div>
                      <h4>🏢 {proposal.vendor_name}</h4>
                      <span className="proposal-id">Proposal #{proposal.id}</span>
                    </div>
                    {proposal.score && (
                      <div 
                        className="score-badge"
                        style={{ backgroundColor: getScoreColor(proposal.score) }}
                      >
                        ⭐ {proposal.score}/10
                      </div>
                    )}
                  </div>
                  {proposal.parsed && (
                    <div className="proposal-details">
                      {Object.entries(proposal.parsed).map(([key, value]) => (
                        <div key={key} className="proposal-field">
                          <span className="field-key">{formatKey(key)}</span>
                          <span className="field-value">{formatValue(value)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {!proposal.parsed && proposal.raw_text && (
                    <div className="proposal-raw">
                      <p className="raw-text">{proposal.raw_text}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === "comparison" && (
        <div className="card">
          <h3>🤖 AI-Powered Comparison Analysis</h3>
          
          {!comparison ? (
            <div className="empty-state" style={{ padding: '2rem', background: 'white' }}>
              <div className="empty-icon">🤖</div>
              <h4 style={{ color: 'var(--text-primary)' }}>
                {proposals.length === 0 && "No Proposals Yet"}
                {proposals.length === 1 && "1 Proposal Available"}
                {proposals.length >= 2 && "Ready to Compare Proposals"}
              </h4>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                {proposals.length === 0 && "Send the RFP to vendors and check your email to receive proposals first."}
                {proposals.length === 1 && "You have 1 proposal. AI comparison works best with 2 or more proposals for side-by-side analysis."}
                {proposals.length >= 2 && `You have ${proposals.length} proposals. Click the button below to generate an AI-powered comparison analysis.`}
              </p>
              {proposals.length > 0 && (
                <button 
                  className="btn btn-primary btn-large" 
                  onClick={runComparison}
                  disabled={comparing}
                >
                  {comparing ? (
                    <>
                      <span className="spinner"></span>
                      Analyzing with AI...
                    </>
                  ) : (
                    proposals.length === 1 ? "🤖 Analyze Proposal" : "🤖 Generate AI Comparison"
                  )}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="comparison-content">
                {typeof comparison === 'string' ? (
                  <div className="comparison-text-content">
                    {comparison.split('\n').map((line, idx) => (
                      <p key={idx} className="comparison-line">{line}</p>
                    ))}
                  </div>
                ) : (
                  <div className="comparison-data">
                    {Object.entries(comparison).map(([key, value]) => (
                      <div key={key} className="comparison-section">
                        <h4 className="comparison-heading">📌 {formatKey(key)}</h4>
                        {typeof value === 'string' ? (
                          <div className="comparison-text-content">
                            {value.split('\n').map((line, idx) => (
                              <p key={idx} className="comparison-line">{line}</p>
                            ))}
                          </div>
                        ) : Array.isArray(value) ? (
                          <ul className="comparison-list">
                            {value.map((item, idx) => (
                              <li key={idx}>{typeof item === 'object' ? formatValue(item) : item}</li>
                            ))}
                          </ul>
                        ) : typeof value === 'object' ? (
                          <div className="comparison-object">
                            {Object.entries(value).map(([k, v]) => (
                              <div key={k} className="comparison-object-item">
                                <span className="item-key">{formatKey(k)}:</span>
                                <span className="item-value">{formatValue(v)}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="comparison-value">{String(value)}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                <button 
                  className="btn btn-secondary" 
                  onClick={runComparison}
                  disabled={comparing}
                >
                  {comparing ? (
                    <>
                      <span className="spinner"></span>
                      Regenerating...
                    </>
                  ) : (
                    "🔄 Regenerate Analysis"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
