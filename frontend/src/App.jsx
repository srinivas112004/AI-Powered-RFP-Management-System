import React, { useEffect, useState } from "react";
import api from "./api";
import CreateRFP from "./pages/CreateRFP";
import Vendors from "./pages/Vendors";
import RFPList from "./pages/RFPList";
import RFPDetails from "./pages/RFPDetails";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedRfpId, setSelectedRfpId] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const preloadVendors = async () => {
      try {
        const response = await api.get("/vendors/");
        setVendors(response.data);
      } catch (error) {
        console.error("Failed to preload vendors", error);
      }
    };

    preloadVendors();
  }, []);

  const handleRfpCreated = (rfp) => {
    setSelectedRfpId(rfp.id);
    setActiveTab("rfps");
    setRefreshTrigger(prev => prev + 1);
  };

  const handleRfpSelect = (id) => {
    setSelectedRfpId(id);
    setActiveTab("details");
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🚀</span>
            <h1>RFP Genius</h1>
          </div>
          <p className="subtitle">AI-Powered Request for Proposal Management</p>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          <span className="tab-icon">📊</span>
          Dashboard
        </button>
        <button
          className={`nav-tab ${activeTab === "rfps" ? "active" : ""}`}
          onClick={() => setActiveTab("rfps")}
        >
          <span className="tab-icon">📋</span>
          All RFPs
        </button>
        <button
          className={`nav-tab ${activeTab === "create" ? "active" : ""}`}
          onClick={() => setActiveTab("create")}
        >
          <span className="tab-icon">➕</span>
          Create RFP
        </button>
        <button
          className={`nav-tab ${activeTab === "vendors" ? "active" : ""}`}
          onClick={() => setActiveTab("vendors")}
        >
          <span className="tab-icon">👥</span>
          Vendors
        </button>
        {selectedRfpId && (
          <button
            className={`nav-tab ${activeTab === "details" ? "active" : ""}`}
            onClick={() => setActiveTab("details")}
          >
            <span className="tab-icon">📊</span>
            RFP #{selectedRfpId}
          </button>
        )}
      </nav>

      <main className="main-content">
        {activeTab === "dashboard" && (
          <Dashboard 
            onNavigate={(tab) => setActiveTab(tab)}
            totalRfps={refreshTrigger}
            totalVendors={vendors.length}
          />
        )}
        {activeTab === "rfps" && (
          <RFPList onSelect={handleRfpSelect} refreshTrigger={refreshTrigger} />
        )}
        {activeTab === "create" && <CreateRFP onCreated={handleRfpCreated} />}
        {activeTab === "vendors" && <Vendors onVendorsChange={setVendors} />}
        {activeTab === "details" && selectedRfpId && (
          <RFPDetails rfpId={selectedRfpId} vendors={vendors} />
        )}
      </main>

      <footer className="footer">
        <p>© 2025 RFP Genius • Powered by Advanced AI Technology</p>
      </footer>
    </div>
  );
}
function Dashboard({ onNavigate, totalRfps, totalVendors }) {
  return (
    <div className="dashboard">
      <div className="page-header">
        <h2 className="page-title">Dashboard Overview</h2>
        <p className="page-subtitle">Track and manage your RFP workflow</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card" onClick={() => onNavigate("rfps")}>
          <div className="stat-icon blue">📋</div>
          <div className="stat-content">
            <h3>Total RFPs</h3>
            <p className="stat-number">{totalRfps || 0}</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => onNavigate("vendors")}>
          <div className="stat-icon purple">👥</div>
          <div className="stat-content">
            <h3>Active Vendors</h3>
            <p className="stat-number">{totalVendors || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">⏳</div>
          <div className="stat-content">
            <h3>Pending Reviews</h3>
            <p className="stat-number">0</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-content">
            <h3>Completed</h3>
            <p className="stat-number">0</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon">📨</div>
              <div className="activity-content">
                <p><strong>Welcome to RFP Genius!</strong></p>
                <span className="activity-time">Get started by creating your first RFP</span>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button className="quick-action-btn" onClick={() => onNavigate("create")}>
              <span className="qa-icon">➕</span>
              Create New RFP
            </button>
            <button className="quick-action-btn" onClick={() => onNavigate("vendors")}>
              <span className="qa-icon">👥</span>
              Add Vendor
            </button>
            <button className="quick-action-btn" onClick={() => onNavigate("rfps")}>
              <span className="qa-icon">📋</span>
              View All RFPs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
