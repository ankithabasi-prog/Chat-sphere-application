import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

interface User {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  profilePicture?: string;
  statusMessage?: string;
}

export default function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPhotoPreview, setShowPhotoPreview] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [sendingVerification, setSendingVerification] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  const getResponseMessage = (data: any, fallback: string) =>
    data?.message || data?.error || fallback;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(`${API_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(getResponseMessage(data, "Unable to load profile."));
        }

        const profile = data.user || data.profile || data;
        const profileUser: User = {
          id: profile._id || profile.id,
          name: profile.name || "",
          email: profile.email || "",
          role: profile.role || "user",
          profilePicture: profile.profilePicture || "",
          statusMessage: profile.statusMessage || "",
        };

        setUser(profileUser);
        setName(profileUser.name || "");
        setStatusMessage(profileUser.statusMessage || "");
        localStorage.setItem("user", JSON.stringify(profileUser));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_URL, navigate, token]);

  const handleSave = async () => {
    setError("");
    setMessage("");
    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(data, "Failed to update profile."));
      }

      const updatedProfile = data.user || data.profile || data;
      const updatedUser: User = {
        ...user,
        name: updatedProfile.name || name.trim(),
        email: updatedProfile.email || user?.email || "",
        role: updatedProfile.role || user?.role || "user",
        profilePicture: updatedProfile.profilePicture || user?.profilePicture || "",
        statusMessage: updatedProfile.statusMessage ?? user?.statusMessage ?? "",
        id: updatedProfile._id || updatedProfile.id || user?.id,
      };

      setUser(updatedUser);
      setName(updatedUser.name || "");
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStatus = async () => {
    setError("");
    setMessage("");
    if (statusMessage.length > 150) {
      setError("Status message cannot exceed 150 characters.");
      return;
    }

    try {
      setSavingStatus(true);
      const response = await fetch(`${API_URL}/api/profile/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ statusMessage }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(data, "Failed to update status message."));
      }

      const updatedUser: User = {
        ...user!,
        statusMessage: data.user?.statusMessage ?? statusMessage.trim(),
      };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setStatusMessage(updatedUser.statusMessage || "");
      setMessage(data.message || "Status message updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status message.");
    } finally {
      setSavingStatus(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError("");
    setMessage("");
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadPicture = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    setError("");
    setMessage("");
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("profilePicture", selectedFile);

      const response = await fetch(`${API_URL}/api/profile/upload-picture`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(data, "Failed to upload profile picture."));
      }

      const updatedProfile = data.user || data.profile || data;
      const updatedPicture =
        updatedProfile.profilePicture ||
        updatedProfile.imageUrl ||
        data.profilePicture ||
        data.imageUrl;

      if (!updatedPicture) {
        throw new Error("Upload completed, but no image URL was returned.");
      }

      const updatedUser: User = { ...user, profilePicture: updatedPicture };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setMessage("Profile picture updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload profile picture.");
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
      setError("New password must contain at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);
      const response = await fetch(`${API_URL}/api/profile/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(data, "Failed to change password."));
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage(data.message || "Password changed successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change password.");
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
    if (newEmail.trim().toLowerCase() === user?.email?.toLowerCase()) {
      setError("This is already your current email address.");
      return;
    }

    try {
      setSendingVerification(true);
      const response = await fetch(`${API_URL}/api/profile/request-email-change`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newEmail: newEmail.trim() }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(data, "Failed to request email change."));
      }

      setNewEmail("");
      setMessage(
        data.message || "Verification link sent. Please check your new email address."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request email change.");
    } finally {
      setSendingVerification(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page profile-loading">
        <div className="profile-loader" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page profile-loading">
        <p>Unable to load your profile.</p>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  const isAdmin = user.role?.toLowerCase() === "admin";

  return (
    <div className="profile-page">
      <aside className="profile-sidebar">
        <Link to="/" className="profile-sidebar-brand">
          <span className="profile-brand-icon">
            <i className="profile-brand-symbol">C</i>
          </span>
          <span>ChatSphere</span>
        </Link>

        <Link to="/" className="profile-sidebar-back-home">
          <span>←</span> Back to Home
        </Link>

        <nav className="profile-sidebar-nav">
          <Link to="/" className="profile-sidebar-link">
            <span className="profile-nav-icon">⌂</span>
            <span>Home</span>
          </Link>
          <Link
            to="/profile"
            className="profile-sidebar-link active"
            aria-current="page"
          >
            <span className="profile-nav-icon">◉</span>
            <span>My Profile</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className="profile-sidebar-link">
              <span className="profile-nav-icon">▦</span>
              <span>Admin Dashboard</span>
            </Link>
          )}
        </nav>

        <div className="profile-sidebar-bottom">
          <div className="profile-sidebar-secure-icon">✓</div>
          <div>
            <strong>Secure Space</strong>
            <span>Your account matters</span>
          </div>
        </div>
      </aside>

      <main className="profile-content">
        <header className="profile-topbar">
          <div>
            <span className="profile-breadcrumb">ACCOUNT / PROFILE</span>
            <h1>My Profile</h1>
            <p>Manage your personal information and account security.</p>
          </div>
        </header>

        {message && (
          <div className="profile-message success-message">
            <span>✓</span> {message}
          </div>
        )}
        {error && (
          <div className="profile-message error-message">
            <span>!</span> {error}
          </div>
        )}

        <section className="profile-layout">
          {/* 1. Full-width profile overview */}
          <section className="profile-panel profile-overview-panel">
            <div className="profile-panel-heading">
              <div>
                <span className="profile-section-eyebrow">PERSONAL DETAILS</span>
                <h2>Profile Overview</h2>
              </div>
              <span className="profile-online-indicator">
                <span /> Active
              </span>
            </div>

            <div className="profile-overview-body">
              <div className="profile-avatar-section">
                <div className="profile-avatar-wrapper">
                  <button
                    type="button"
                    className="profile-avatar-view-btn"
                    onClick={() => setShowPhotoPreview(true)}
                    aria-label="View profile picture"
                  >
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt="Profile" className="profile-avatar" />
                    ) : (
                      <div className="profile-avatar profile-avatar-placeholder">
                        {(user.name || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    className="profile-avatar-add-btn"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile picture"
                    title="Change profile picture"
                  >
                    +
                  </button>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  hidden
                />

                {selectedFile && (
                  <div className="profile-photo-actions">
                    <span>{selectedFile.name}</span>
                    <button type="button" onClick={handleUploadPicture} disabled={uploading}>
                      {uploading ? "Uploading..." : "Upload"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="profile-overview-info">
                <div className="profile-identity-row">
                  <div className="profile-identity">
                    <h2>{user.name || "User"}</h2>
                    <p>{user.email}</p>
                    <span className="profile-role-tag">{user.role || "User"}</span>
                  </div>
                  <div className="profile-status-message">
                    <label htmlFor="statusMessage">Your Status Message</label>
                    <textarea
                      id="statusMessage"
                      value={statusMessage}
                      onChange={(e) => setStatusMessage(e.target.value)}
                      placeholder="Write something about yourself..."
                      maxLength={150}
                      rows={2}
                    />
                    <div className="profile-status-message-footer">
                      <span>{statusMessage.length}/150 characters</span>
                      <button
                        type="button"
                        onClick={handleSaveStatus}
                        disabled={savingStatus}
                      >
                        {savingStatus ? "Saving..." : "Save Status"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Personal information and 3. Account security */}
          <div className="profile-detail-grid">
            <section className="profile-panel profile-account-fields">
              <div className="profile-panel-heading">
                <div>
                  <span className="profile-section-eyebrow">ACCOUNT INFORMATION</span>
                  <h2>Personal Information</h2>
                </div>
                {!editing && (
                  <button
                    type="button"
                    className="profile-edit-btn"
                    onClick={() => {
                      setEditing(true);
                      setError("");
                      setMessage("");
                    }}
                  >
                    Edit Details
                  </button>
                )}
              </div>

              <div className="profile-info-grid">
                <div className="profile-info-field">
                  <label>Full Name</label>
                  {editing ? (
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="profile-info-value">{user.name || "Not provided"}</div>
                  )}
                </div>
                <div className="profile-info-field">
                  <label>Email Address</label>
                  <div className="profile-info-value">
                    {user.email || "Not provided"}
                    <span className="profile-verified-label">Verified account</span>
                  </div>
                </div>
                <div className="profile-info-field">
                  <label>Account Role</label>
                  <div className="profile-info-value">{user.role || "User"}</div>
                </div>
              </div>

              {editing && (
                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-save-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>

            <section className="profile-panel profile-security-panel">
              <div className="profile-panel-heading">
                <div>
                  <span className="profile-section-eyebrow">PROTECT YOUR ACCOUNT</span>
                  <h2>Account Security</h2>
                </div>
              </div>

              <div className="profile-security-section">
                <h3>Change Password</h3>
                <p>Update your password to keep your account secure.</p>
                <div className="profile-security-form">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                  <button
                    type="button"
                    className="profile-security-btn"
                    onClick={handleChangePassword}
                    disabled={changingPassword}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>

              <div className="profile-panel-divider" />

              <div className="profile-security-section">
                <h3>Change Email Address</h3>
                <p>A verification link will be sent to your new email address.</p>
                <div className="profile-current-email">
                  <label>Current Email</label>
                  <span>{user.email}</span>
                </div>
                <div className="profile-security-form">
                  <label htmlFor="newEmail">New Email Address</label>
                  <input
                    id="newEmail"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Enter new email address"
                  />
                  <button
                    type="button"
                    className="profile-security-btn"
                    onClick={handleRequestEmailChange}
                    disabled={sendingVerification}
                  >
                    {sendingVerification ? "Sending..." : "Send Verification Link"}
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* 4. Full-width account status */}
          <section className="profile-panel profile-status-panel">
            <div className="profile-panel-heading">
              <div>
                <span className="profile-section-eyebrow">ACCOUNT OVERVIEW</span>
                <h2>Account Status</h2>
              </div>
              <span className="profile-online-indicator">
                <span /> Account active
              </span>
            </div>
            <div className="profile-status-grid">
              <div className="profile-status-item">
                <span className="profile-status-icon">✓</span>
                <div>
                  <span>Account Status</span>
                  <strong>Active</strong>
                </div>
              </div>
              <div className="profile-status-item">
                <span className="profile-status-icon">♙</span>
                <div>
                  <span>Account Role</span>
                  <strong>{isAdmin ? "Administrator" : "User"}</strong>
                </div>
              </div>
              <div className="profile-status-item">
                <span className="profile-status-icon">▣</span>
                <div>
                  <span>Profile Photo</span>
                  <strong>{user.profilePicture ? "Uploaded" : "Default"}</strong>
                </div>
              </div>
            </div>
          </section>
        </section>
      </main>

      {showPhotoPreview && user.profilePicture && (
        <div
          className="profile-photo-modal"
          onClick={() => setShowPhotoPreview(false)}
          role="presentation"
        >
          <div
            className="profile-photo-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="profile-photo-modal-close"
              onClick={() => setShowPhotoPreview(false)}
              aria-label="Close photo preview"
            >
              ×
            </button>
            <img
              src={user.profilePicture}
              alt="Full size profile"
              className="profile-photo-modal-image"
            />
            <p>{user.name || "Profile Photo"}</p>
          </div>
        </div>
      )}
    </div>
  );
}
