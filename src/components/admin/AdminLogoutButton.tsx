"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleLogout() {
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("Sign out could not be completed.");
        return;
      }
      router.replace("/admin/login");
      router.refresh();
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Sign out could not be completed.",
      );
    }
  }

  return (
    <div>
      <button className="admin-logout-button" onClick={handleLogout} type="button">
        Sign out
      </button>
      {error && (
        <p className="admin-inline-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
