
import { useState } from "react";
import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    alert("Signup backend integration is coming next!");
  };

  const handleGoogleSuccess = () => {
    alert(
      "Google response received! Backend verification will be connected next."
    );
  };

  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="brand">
          <span className="brand-icon">C</span>
          <span>ChatSphere</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">START SOMETHING GREAT</span>
          <h1>
            Your people.
            <br />
            Your space.
            <br />
            <span>Your conversations.</span>
          </h1>
          <p>
            Join ChatSphere and make every conversation
            meaningful. Connect with people who matter.
          </p>
        </div>

        <div className="visual-footer">
          © 2026 ChatSphere. Connect without limits.
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-card">
          <div className="mobile-brand">ChatSphere</div>
          <span className="welcome-label">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="form-description">
            Join our community and start connecting today.
          </p>

          <form onSubmit={handleSignup}>
            <label>Full name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-heading">
              <label>Password</label>
            </div>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label>Confirm password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            <button className="login-submit" type="submit">
              Create account <span>→</span>
            </button>
          </form>

          <div className="form-divider">
            <span>OR SIGN UP WITH</span>
          </div>

          <div className="google-login">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert("Google Sign-Up failed. Please try again.")}
              theme="outline"
              size="large"
              text="signup_with"
              shape="rectangular"
              width="100%"
            />
          </div>

          <p className="signup-text" style={{ marginTop: 25 }}>
            Already a member? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <div className="form-bottom">
          Secure connections. Meaningful conversations.
        </div>
      </div>
    </div>
  );
}
