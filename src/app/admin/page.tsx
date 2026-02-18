"use client";

import { useState } from "react";
import AdminDashboard from "@/components/admin/dashboard";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [userRole, setUserRole] = useState<"user" | "admin">("user");
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  return (
    <main className="min-h-screen bg-background">
      <AdminDashboard onBack={() => setShowAdminPanel(false)} />
    </main>
  );
}
