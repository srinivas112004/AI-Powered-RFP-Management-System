import React, { useState } from "react";
import api from "../api";

export default function CreateRFP({ onCreated }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [structured, setStructured] = useState(null);
  const [error, setError] = useState(null);

  const examples = [
    "We need cloud storage solution for 50TB data with 99.9% uptime SLA, budget $10k/year",
    "Looking for enterprise CRM system supporting 200 users, integration with Salesforce required",
    "Request proposals for office furniture: 30 desks, 30 chairs, 5 conference tables, delivery within 2 months"
  ];

  const handleCreate = async () => {
    if (!text.trim()) {
      setError("Please enter RFP details");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await api.post("/rfps/", { text });
      setStructured(res.data.structured);
      
      setTimeout(() => {
        onCreated && onCreated(res.data);
        setText("");
        setStructured(null);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create RFP. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const useExample = (example) => {
    setText(example);
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2 className="page-title">Create New RFP</h2>
        <p className="page-subtitle">
          Describe your requirements in natural language. Our AI will structure it automatically.
        </p>

        <div className="form-group">
          <label className="form-label">RFP Description</label>
          <textarea
            className="form-textarea"
            rows={8}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            placeholder="Describe what you need in detail: products/services, requirements, budget, timeline, etc."
            disabled={loading}
          />
          <div className="char-count">{text.length} characters</div>
        </div>

        {error && (
          <div className="alert alert-error">
            ⚠️ {error}
          </div>
        )}

        <div className="button-group">
          <button 
            className="btn btn-primary btn-large" 
            onClick={handleCreate} 
            disabled={loading || !text.trim()}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Processing with AI...
              </>
            ) : (
              "🤖 Create RFP with AI"
            )}
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setText("");
              setStructured(null);
              setError(null);
            }}
            disabled={loading}
          >
            Clear
          </button>
        </div>

        <div className="examples-section">
          <h3>💡 Quick Examples</h3>
          <div className="examples-grid">
            {examples.map((example, idx) => (
              <div key={idx} className="example-card" onClick={() => useExample(example)}>
                <p>{example}</p>
              </div>
            ))}
          </div>
        </div>

        {structured && (
          <div className="result-section">
            <div className="success-banner">
              ✅ RFP Created Successfully!
            </div>
            <h3>📋 Structured RFP Data</h3>
            <div className="structured-data">
              {Object.entries(structured).map(([key, value]) => (
                <div key={key} className="data-row">
                  <span className="data-key">{key}:</span>
                  <span className="data-value">
                    {typeof value === 'object' ? JSON.stringify(value, null, 2) : value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
