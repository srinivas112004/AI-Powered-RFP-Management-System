import React, { useEffect, useState } from "react";
import api from "../api";

export default function RFPList({ onSelect, refreshTrigger }) {
  const [rfps, setRfps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/rfps/");
      setRfps(res.data);
    } catch (err) {
      setError("Failed to load RFPs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [refreshTrigger]);

  const filteredRfps = rfps.filter(rfp => {
    const search = searchTerm.toLowerCase();
    return (
      rfp.title?.toLowerCase().includes(search) ||
      rfp.id?.toString().includes(search) ||
      JSON.stringify(rfp.structured).toLowerCase().includes(search)
    );
  });

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner-large"></div>
          <p>Loading RFPs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="alert alert-error">
          {error}
          <button className="btn btn-secondary" onClick={load}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">All RFPs</h2>
          <p className="page-subtitle">Manage and track all your requests for proposals</p>
        </div>
        <button className="btn btn-secondary" onClick={load}>
          🔄 Refresh
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search RFPs by title, ID, or content..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-value">{rfps.length}</span>
          <span className="stat-label">Total RFPs</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{filteredRfps.length}</span>
          <span className="stat-label">Showing</span>
        </div>
      </div>

      {filteredRfps.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No RFPs Found</h3>
          <p>{searchTerm ? "Try adjusting your search terms" : "Create your first RFP to get started"}</p>
        </div>
      ) : (
        <div className="rfp-grid">
          {filteredRfps.map((rfp) => (
            <div key={rfp.id} className="rfp-card" onClick={() => onSelect(rfp.id)}>
              <div className="rfp-card-header">
                <span className="rfp-id">RFP #{rfp.id}</span>
                <span className="rfp-date">{formatDate(rfp.created_at)}</span>
              </div>
              <h3 className="rfp-title">{rfp.title || "Untitled RFP"}</h3>
              {rfp.structured && (
                <div className="rfp-meta">
                  {rfp.structured.budget && (
                    <span className="meta-tag">💰 {rfp.structured.budget}</span>
                  )}
                  {rfp.structured.deadline && (
                    <span className="meta-tag">📅 {rfp.structured.deadline}</span>
                  )}
                  {rfp.structured.category && (
                    <span className="meta-tag">🏷️ {rfp.structured.category}</span>
                  )}
                </div>
              )}
              <div className="rfp-card-footer">
                <button className="btn btn-link">View Details →</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
