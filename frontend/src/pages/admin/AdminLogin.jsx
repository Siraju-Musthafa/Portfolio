import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import "../../styles/Admin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("admin/login/", form);

      console.log("Admin login response:", response.data);

      const data = response.data;

      // Support common JWT response formats.
      const accessToken = data.access || data.token || data.access_token;

      const refreshToken = data.refresh || data.refresh_token || "";

      if (!accessToken) {
        throw new Error(
          "Login succeeded, but Django did not return an access token. Check admin_auth.py.",
        );
      }

      // Save authentication details.
      localStorage.setItem("adminAccess", accessToken);

      if (refreshToken) {
        localStorage.setItem("adminRefresh", refreshToken);
      } else {
        localStorage.removeItem("adminRefresh");
      }

      localStorage.setItem(
        "adminUser",
        JSON.stringify(
          data.user || {
            username: form.username,
          },
        ),
      );

      console.log("Saved access token:", localStorage.getItem("adminAccess"));

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin login error:", err.response?.data || err);

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message ||
          "Unable to log in. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <p className="admin-eyebrow">PORTFOLIO CONTROL PANEL</p>

        <h1>Welcome back.</h1>

        <p className="admin-muted">Sign in to manage your portfolio.</p>

        <label htmlFor="username">Username</label>

        <input
          id="username"
          type="text"
          autoComplete="username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        {error && <p className="admin-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "SIGNING IN..." : "SIGN IN"}
        </button>
      </form>
    </main>
  );
}
