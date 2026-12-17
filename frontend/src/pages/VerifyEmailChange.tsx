
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./Profile.css";

export default function VerifyEmailChange() {
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setError("Verification token is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/profile/verify-email-change`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Email verification failed."
          );
        }

        setMessage(result.message);

        // Update the stored email for the logged-in user.
        try {
          const storedUser = JSON.parse(
            localStorage.getItem("user") || "{}"
          );

          storedUser.email = result.email;
          localStorage.setItem("user", JSON.stringify(storedUser));
        } catch {
          // Verification succeeded even if local storage cannot be updated.
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to verify email."
        );
      } finally {
        setLoading(false);
      }
    };

    verifyEmail();
  }, [API_URL, searchParams]);

  return (
    <div className="profile-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          ChatSphere
        </Link>
      </nav>

      <main className="profile-container">
        <div className="profile-card">
          <div className="profile-heading">
            <span>EMAIL VERIFICATION</span>
            <h1>Verify Your Email</h1>
          </div>

          {loading && <p>Verifying your email address...</p>}

          {message && (
            <p className="admin-success">{message}</p>
          )}

          {error && (
            <p className="admin-error">{error}</p>
          )}

          {!loading && (
            <div className="profile-actions">
              <Link to="/profile" className="profile-home-btn">
                Go to Profile
              </Link>

              <Link to="/" className="secondary-btn">
                Back to Home
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
