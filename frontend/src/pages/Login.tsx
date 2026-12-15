
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login successful! Welcome to ChatSphere.");
      navigate("/");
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
const handleGoogleSuccess = async (response: CredentialResponse) => {
  try {
    setError("");
    setLoading(true);

    if (!response.credential) {
      throw new Error("Google authentication failed.");
    }

    const apiResponse = await fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/google`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          credential: response.credential,
        }),
      }
    );

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      throw new Error(data.message || "Google login failed.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    alert("Google login successful! Welcome to ChatSphere.");
    navigate("/");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Google login failed."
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
          <span className="eyebrow">YOUR WORLD. YOUR PEOPLE.</span>
          <h1>
            Conversations
            <br />
            that bring us
            <br />
            <span>closer.</span>
          </h1>
          <p>
            A place to connect, share moments and stay close
            to the people who matter.
          </p>

          <div className="chat-preview">
            <div className="avatar">A</div>
            <div>
              <strong>Alex Morgan</strong>
              <p>Hey! Great to see you here 👋</p>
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

          <span className="welcome-label">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="form-description">
            Enter your details to continue your conversations.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />

            <div className="password-heading">
              <label>Password</label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <p style={{ color: "#e74c3c", marginTop: 12, fontSize: 13 }}>
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span> →</span>}
            </button>
          </form>

          <div className="form-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="google-login">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert("Google Sign-In failed. Please try again.")}
              theme="outline"
              size="large"
              text="signin_with"
              shape="rectangular"
              width="100%"
            />
          </div>

          <p className="signup-text">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>

        <div className="form-bottom">
          <span>Secure connections. Meaningful conversations.</span>
        </div>
      </div>
    </div>
  );
}
