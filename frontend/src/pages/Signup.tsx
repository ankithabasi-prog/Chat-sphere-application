
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";

export default function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      alert("Account created successfully! Please sign in.");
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
      throw new Error(data.message || "Google signup failed.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    alert("Google Sign-Up successful! Welcome to ChatSphere.");
    navigate("/");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Google signup failed."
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
              disabled={loading}
            />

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
            </div>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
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

            <label>Confirm password</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
              disabled={loading}
            />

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
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span> →</span>}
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
