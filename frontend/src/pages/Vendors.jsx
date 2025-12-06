import React, { useEffect, useState } from "react";
import api from "../api";

export default function Vendors({ onVendorsChange }) {
  const [vendors, setVendors] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/vendors/");
      setVendors(res.data);
      onVendorsChange && onVendorsChange(res.data);
    } catch (err) {
      setError("Failed to load vendors");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const addVendor = async () => {
    setValidationError("");
    
    if (!name.trim()) {
      setValidationError("Vendor name is required");
      return;
    }
    
    if (!email.trim()) {
      setValidationError("Email address is required");
      return;
    }
    
    if (!validateEmail(email)) {
      setValidationError("Please enter a valid email address");
      return;
    }

    try {
      await api.post("/vendors/", { name, email });
      setName("");
      setEmail("");
      await load();
    } catch (err) {
      setValidationError(err.response?.data?.error || "Failed to add vendor");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addVendor();
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    const search = searchTerm.toLowerCase();
    return (
      vendor.name.toLowerCase().includes(search) ||
      vendor.email.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner-large"></div>
          <p>Loading vendors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Vendor Management</h2>
          <p className="page-subtitle">Add and manage your vendor contacts</p>
        </div>
      </div>

      <div className="card">
        <h3>➕ Add New Vendor</h3>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Vendor Name</label>
            <input
              className="form-input"
              placeholder="e.g., Acme Corporation"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setValidationError("");
              }}
              onKeyPress={handleKeyPress}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="vendor@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setValidationError("");
              }}
              onKeyPress={handleKeyPress}
            />
          </div>
          <button className="btn btn-primary" onClick={addVendor}>
            Add Vendor
          </button>
        </div>
        {validationError && (
          <div className="alert alert-error">{validationError}</div>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button className="btn btn-secondary" onClick={load}>Retry</button>
        </div>
      )}

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search vendors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-value">{vendors.length}</span>
          <span className="stat-label">Total Vendors</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{filteredVendors.length}</span>
          <span className="stat-label">Showing</span>
        </div>
      </div>

      {filteredVendors.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No Vendors Found</h3>
          <p>{searchTerm ? "Try adjusting your search terms" : "Add your first vendor to get started"}</p>
        </div>
      ) : (
        <div className="vendor-grid">
          {filteredVendors.map((vendor) => (
            <div key={vendor.id} className="vendor-card">
              <div className="vendor-avatar">
                {vendor.name.charAt(0).toUpperCase()}
              </div>
              <div className="vendor-info">
                <h4>{vendor.name}</h4>
                <p>📧 {vendor.email}</p>
                <span className="vendor-id">ID: {vendor.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
