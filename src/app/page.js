"use client";

import { useEffect } from "react";
import LoginScreen from "@/components/LoginScreen";
import Sidebar from "@/components/Sidebar";
import DashboardTab from "@/components/DashboardTab";
import LiveCameraTab from "@/components/LiveCameraTab";
import InvestigationTab from "@/components/InvestigationTab";
import PersonnelTab from "@/components/PersonnelTab";
import EvaluationTab from "@/components/EvaluationTab";
import SettingsTab from "@/components/SettingsTab";
import Modals from "@/components/Modals";
import { mountVisionSearchApp } from "@/lib/visionEngine";

export default function HomePage() {
  useEffect(() => {
    mountVisionSearchApp();
    // Safety net: never leave the spinner on screen if startup fails
    const timer = setTimeout(() => {
      const loader = document.getElementById("app-loader");
      if (loader) loader.style.display = "none";
    }, 15000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div id="app-loader" className="app-loader" role="status">
        <div className="app-loader-spinner" />
        <span>Loading...</span>
      </div>

      <LoginScreen />

      <div id="app-shell" className="app-shell" style={{ display: "none" }}>
        <Sidebar />

        <div className="app-main">
          <header className="app-header">
            <div className="header-left">
              <button type="button" id="btn-mobile-menu" className="mobile-menu-btn" aria-label="Open navigation">
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="top-page-title" id="top-page-title">
                Command dashboard
              </h1>
              <span className="header-mode-tag" id="current-mode-label">
                HISTORICAL CCTV ARCHIVE
              </span>
            </div>
          </header>

          <main className="app-body">
            <DashboardTab />
            <LiveCameraTab />
            <InvestigationTab />
            <PersonnelTab />
            <EvaluationTab />
            <SettingsTab />
          </main>

          <Modals />
        </div>
      </div>
    </>
  );
}
