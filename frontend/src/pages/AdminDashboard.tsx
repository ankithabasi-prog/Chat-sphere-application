
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

interface DashboardUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
}

interface DashboardData {
  statistics: {
    totalUsers: number;
    totalAdmins: number;
    totalRegularUsers: number;
  };
  users: DashboardUser[];
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUser, setUpdatingUser] = useState("");
  const [message, setMessage] = useState("");

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

  const refreshDashboard = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to refresh dashboard");
    }

    setData(result);
  };

  const refreshUsers = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/admin/users?search=${encodeURIComponent(search)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to refresh users");
    }

    setUsers(result.users);
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");

    if (!token || user?.role !== "admin") {
      navigate("/", { replace: true });
      return;
    }

    const fetchDashboard = async () => {
      try {
        await refreshDashboard();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate, API_URL]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const timer = setTimeout(async () => {
      try {
        await refreshUsers();
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search, API_URL]);

  const handleRoleChange = async (
    userId: string,
    currentRole: string
  ) => {
    const newRole = currentRole === "admin" ? "user" : "admin";

    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      return;
    }

    try {
      setUpdatingUser(userId);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update user role");
      }

      await refreshUsers();
      await refreshDashboard();
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Role update failed");
    } finally {
      setUpdatingUser("");
    }
  };

  const handleBlockChange = async (
    userId: string,
    currentlyBlocked: boolean
  ) => {
    const newBlockedStatus = !currentlyBlocked;
    const action = newBlockedStatus ? "block" : "unblock";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      setUpdatingUser(userId);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/block`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isBlocked: newBlockedStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update block status");
      }

      await refreshUsers();
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Block status update failed");
    } finally {
      setUpdatingUser("");
    }
  };

  const handleDeleteUser = async (user: DashboardUser) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.name} (${user.email})? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setUpdatingUser(user._id);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/admin/users/${user._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete user");
      }

      await refreshUsers();
      await refreshDashboard();

      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "User deletion failed");
    } finally {
      setUpdatingUser("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  if (error && !data) {
    return <div className="admin-loading">{error}</div>;
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          ChatSphere Admin
        </Link>

        <div>
          <span>Administrator</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="admin-main">
        <h1>Admin Dashboard</h1>
        <p>Manage users and monitor your ChatSphere platform.</p>

        <div className="admin-stats">
          <div className="admin-stat-card">
            <span>Total Users</span>
            <h2>{data?.statistics.totalUsers}</h2>
          </div>

          <div className="admin-stat-card">
            <span>Regular Users</span>
            <h2>{data?.statistics.totalRegularUsers}</h2>
          </div>

          <div className="admin-stat-card">
            <span>Administrators</span>
            <h2>{data?.statistics.totalAdmins}</h2>
          </div>
        </div>

        <section className="admin-users">
          <h2>Registered Users</h2>

          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-search"
          />

          {message && <p className="admin-success">{message}</p>}
          {error && <p className="admin-error">{error}</p>}

          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Role Action</th>
                  <th>Account Action</th>
                </tr>
              </thead>

              <tbody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>

                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>

                      <td>{user.isBlocked ? "Blocked" : "Active"}</td>

                      <td>
                        <button
                          className="role-action-btn"
                          disabled={updatingUser === user._id}
                          onClick={() => handleRoleChange(user._id, user.role)}
                        >
                          {updatingUser === user._id
                            ? "Updating..."
                            : user.role === "admin"
                              ? "Demote"
                              : "Promote"}
                        </button>
                      </td>

                      <td>
                        <button
                          className="role-action-btn"
                          disabled={updatingUser === user._id}
                          onClick={() => handleBlockChange(user._id, user.isBlocked)}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>

                        {" "}

                        <button
                          className="role-action-btn"
                          disabled={updatingUser === user._id}
                          onClick={() => handleDeleteUser(user)}
                        >
                          {updatingUser === user._id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
