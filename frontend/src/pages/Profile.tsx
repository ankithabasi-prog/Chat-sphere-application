
import { Link, useNavigate } from "react-router-dom";

interface User {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  profilePicture?: string;
}

export default function Profile() {
  const navigate = useNavigate();

  let user: User = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  if (!localStorage.getItem("token")) {
    navigate("/login");
    return null;
  }

  const initial = user.name?.charAt(0).toUpperCase() || "U";

  return (
    <div className="profile-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          ChatSphere
        </Link>
        <Link to="/" className="secondary-btn">
          Back to Home
        </Link>
      </nav>

      <main className="profile-container">
        <div className="profile-card">
          <div className="profile-heading">
            <span>YOUR ACCOUNT</span>
            <h1>My Profile</h1>
            <p>View your ChatSphere account information.</p>
          </div>

          <div className="profile-avatar">
            {user.profilePicture ? (
              <img src={user.profilePicture} alt="Profile" />
            ) : (
              initial
            )}
          </div>

          <h2>{user.name || "User"}</h2>
          <p className="profile-email">{user.email || "No email available"}</p>

          <div className="profile-details">
            <div className="profile-detail">
              <span>Full Name</span>
              <strong>{user.name || "Not available"}</strong>
            </div>

            <div className="profile-detail">
              <span>Email Address</span>
              <strong>{user.email || "Not available"}</strong>
            </div>

            <div className="profile-detail">
              <span>Account Role</span>
              <strong>{user.role || "User"}</strong>
            </div>
          </div>

          <Link to="/" className="profile-home-btn">
            Go to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
