
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid or missing reset link. Please request a new one.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      alert("Password reset successfully! Please sign in with your new password.");
      navigate("/login");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="brand">
          <span className="brand-icon">C</span>
          <span>ChatSphere</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">SECURE YOUR ACCOUNT</span>

          <h1>
            A stronger
            <br />
            password.
            <br />
            <span>A fresh start.</span>
          </h1>

          <p>
            Create a new password to protect your account
            and get back to the conversations that matter.
          </p>

          <div className="chat-preview">
            <div className="avatar">C</div>
            <div>
              <strong>Your account, protected</strong>
              <p>Stay connected with confidence.</p>
            </div>
            <span className="online-dot" />
          </div>
        </div>

        <div className="visual-footer">
          © 2026 ChatSphere. Connect without limits.
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-card">
          <div className="mobile-brand">ChatSphere</div>

          <span className="welcome-label">PASSWORD RECOVERY</span>

          <h2>Create a new password</h2>

          <p className="form-description">
            Choose a strong password for your ChatSphere account.
            Make sure you remember it.
          </p>

          <form onSubmit={handleReset}>
            <label>New Password</label>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <p style={{ fontSize: 12, color: "#888", marginTop: 7, marginBottom: 20 }}>
              Use at least 8 characters.
            </p>

            <label>Confirm New Password</label>

            <div className="password-input">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <p style={{ color: "#e74c3c", fontSize: 13, marginTop: 15 }}>
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
              style={{ marginTop: 25 }}
            >
              {loading ? "Resetting Password..." : "Reset Password"}
              {!loading && <span> →</span>}
            </button>
          </form>

          <p className="signup-text" style={{ marginTop: 30 }}>
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <div className="form-bottom">
          Secure connections. Meaningful conversations.
        </div>
      </div>
    </div>
  );
}
