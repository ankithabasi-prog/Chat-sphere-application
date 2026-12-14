
import { useState } from "react";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reset link.");
      }

      alert("Password reset link sent to your email!");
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
          <span className="eyebrow">WE'VE GOT YOU</span>
          <h1>
            A fresh start
            <br />
            is just one
            <br />
            <span>step away.</span>
          </h1>
          <p>
            Don't worry! It happens. We'll help you get
            back to your conversations.
          </p>
        </div>

        <div className="visual-footer">
          © 2026 ChatSphere. Connect without limits.
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-card">
          <div className="mobile-brand">ChatSphere</div>

          <span className="welcome-label">ACCOUNT RECOVERY</span>
          <h2>Forgot password?</h2>

          <p className="form-description">
            Enter your registered email address. We'll send
            you instructions to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />

            {message && (
              <p style={{ color: "green", marginTop: 12 }}>
                {message}
              </p>
            )}

            {error && (
              <p style={{ color: "red", marginTop: 12 }}>
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send reset link"}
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
