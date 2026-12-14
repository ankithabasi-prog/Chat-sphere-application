import { useState } from "react";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Password reset backend integration is coming next!");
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
            />

            <button className="login-submit" type="submit">
              Send reset link <span>→</span>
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