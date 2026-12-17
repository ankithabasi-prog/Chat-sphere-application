
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

interface User {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  profilePicture?: string;
}

export default function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User>({});
  const [name, setName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [sendingVerification, setSendingVerification] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load profile");
        }

        const profile = result.user;

        const updatedUser: User = {
          id: profile._id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          profilePicture: profile.profilePicture,
        };

        setUser(updatedUser);
        setName(updatedUser.name || "");
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Profile loading failed"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_URL, navigate]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update profile");
      }

      const updatedUser: User = {
        ...user,
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        profilePicture: result.user.profilePicture,
      };

      setUser(updatedUser);
      setName(updatedUser.name || "");
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setEditing(false);
      setMessage(result.message || "Profile updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user.name || "");
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleFileChange = (file: File | undefined) => {
    setError("");
    setMessage("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadPicture = async () => {
    if (!selectedFile) {
      setError("Please select a profile picture first.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("profilePicture", selectedFile);

      const response = await fetch(
        `${API_URL}/api/profile/upload-picture`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image upload failed");
      }

      const updatedUser: User = {
        ...user,
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        profilePicture: result.user.profilePicture,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMessage(result.message || "Profile picture uploaded successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Profile picture upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleChangePassword = async () => {
    setError("");
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/profile/change-password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to change password.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage(result.message || "Password changed successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Password change failed."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleRequestEmailChange = async () => {
    setError("");
    setMessage("");

    if (!newEmail.trim()) {
      setError("Please enter your new email address.");
      return;
    }

    try {
      setSendingVerification(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/profile/request-email-change`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: newEmail.trim() }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to send verification email."
        );
      }

      setNewEmail("");
      setMessage(result.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Email verification request failed."
      );
    } finally {
      setSendingVerification(false);
    }
  };

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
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
            <p>Manage your ChatSphere account information.</p>
          </div>

          {message && <p className="admin-success">{message}</p>}
          {error && <p className="admin-error">{error}</p>}

          <div className="profile-layout">

            {/* LEFT: Profile Details */}
            <section className="profile-main-section">
              <div className="profile-avatar-wrapper">
                <div className="profile-avatar">
                  {user.profilePicture ? (
                    <img src={user.profilePicture} alt="Profile" />
                  ) : (
                    initial
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />

                <button
                  type="button"
                  className="profile-photo-add"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  aria-label="Add profile photo"
                  title="Change profile photo"
                >
                  +
                </button>
              </div>

              {selectedFile && (
                <div className="profile-photo-actions">
                  <span className="selected-photo-name">
                    {selectedFile.name}
                  </span>

                  <button
                    type="button"
                    className="profile-home-btn"
                    onClick={handleUploadPicture}
                    disabled={uploading}
                  >
                    {uploading ? "Uploading..." : "Upload Photo"}
                  </button>
                </div>
              )}

              <h2>{user.name || "User"}</h2>

              <p className="profile-email">
                {user.email || "No email available"}
              </p>

              <div className="profile-details">
                <div className="profile-detail">
                  <span>Full Name</span>

                  {editing ? (
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                    />
                  ) : (
                    <strong>{user.name || "Not available"}</strong>
                  )}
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

              {editing ? (
                <div className="profile-actions">
                  <button
                    className="profile-home-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="profile-actions">
                  <button
                    className="profile-home-btn"
                    onClick={() => {
                      setEditing(true);
                      setMessage("");
                      setError("");
                    }}
                  >
                    Edit Profile
                  </button>

                  <Link to="/" className="profile-home-btn">
                    Go to Home
                  </Link>
                </div>
              )}
            </section>

            {/* RIGHT: Account Settings */}
            <section className="profile-settings-column">

              <div className="change-password-section">
                <h2>Change Password</h2>
                <p>Update your account password securely.</p>

                <div className="profile-detail">
                  <span>Current Password</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="profile-detail">
                  <span>New Password</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                  />
                </div>

                <div className="profile-detail">
                  <span>Confirm New Password</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="button"
                  className="profile-home-btn"
                  onClick={handleChangePassword}
                  disabled={changingPassword}
                >
                  {changingPassword ? "Changing Password..." : "Change Password"}
                </button>
              </div>

              <div className="change-password-section">
                <h2>Change Email Address</h2>
                <p>
                  Enter your new email address. We will send a verification
                  link to confirm the change.
                </p>

                <div className="profile-detail">
                  <span>Current Email</span>
                  <strong>{user.email || "Not available"}</strong>
                </div>

                <div className="profile-detail">
                  <span>New Email Address</span>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Enter your new email address"
                    autoComplete="email"
                  />
                </div>

                <button
                  type="button"
                  className="profile-home-btn"
                  onClick={handleRequestEmailChange}
                  disabled={sendingVerification}
                >
                  {sendingVerification
                    ? "Sending..."
                    : "Send Verification Email"}
                </button>
              </div>

            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
