"use client";

import { useState } from "react";
import IncidentFeed from "@/components/user/Feed";
import AdminDashboard from "@/components/admin/dashboard";

export default function Home() {
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  return (
    <main className="min-h-screen bg-background">
      {showAdminPanel ? (
        <AdminDashboard onBack={() => setShowAdminPanel(false)} />
      ) : (
        <IncidentFeed />
      )}
    </main>
  );
}
