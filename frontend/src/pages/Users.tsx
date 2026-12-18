
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Users.css";

interface User {
  _id: string;
  name: string;
  email: string;
  profilePicture?: string;
  statusMessage?: string;
  isOnline: boolean;
}

export default function Users() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const openChat = (userId: string) => {
    navigate(`/chat/${userId}`);
  };

  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login to view users.");
        }

        const response = await fetch(
          `http://localhost:5000/api/users/search?query=${encodeURIComponent(query.trim())}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load users.");
        }

        if (active) {
          setUsers(data.users || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
          setUsers([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, query.trim() ? 350 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    userId: string
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openChat(userId);
    }
  };

  return (
    <div className="users-page">
      <header className="users-header">
        <Link to="/" className="users-brand">
          <span className="users-brand-icon">C</span>
          ChatSphere
        </Link>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </header>

      <main className="users-content">
        <div className="users-heading">
          <span className="users-tag">CHATSPHERE COMMUNITY</span>
          <h1>Find People</h1>
          <p>
            Connect with people on ChatSphere and start a conversation.
          </p>
        </div>

        <div className="user-search-box">
          <span className="search-icon">⌕</span>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {query && (
            <button
              type="button"
              className="clear-search"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="users-results-heading">
          <h2>{query.trim() ? "Search Results" : "All People"}</h2>
          {!loading && <span>{users.length} found</span>}
        </div>

        {loading && (
          <div className="users-message">
            Loading users...
          </div>
        )}

        {!loading && error && (
          <div className="users-message users-error">
            {error}
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className="users-message">
            <div className="empty-icon">⌕</div>
            <h3>
              {query.trim() ? "No users found" : "No users available"}
            </h3>
            <p>
              {query.trim()
                ? "Try searching with another name or email."
                : "Registered users will appear here."}
            </p>
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <div className="users-list">
            {users.map((user) => (
              <div
                className="user-card"
                key={user._id}
                role="link"
                tabIndex={0}
                aria-label={`Open chat with ${user.name}`}
                onClick={() => openChat(user._id)}
                onKeyDown={(event) =>
                  handleCardKeyDown(event, user._id)
                }
              >
                <div className="user-card-avatar">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name}
                    />
                  ) : (
                    <span>
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}

                  <span
                    className={`user-online-indicator ${
                      user.isOnline ? "online" : "offline"
                    }`}
                  />
                </div>

                <div className="user-card-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <span className="user-status-message">
                    {user.statusMessage || "Available on ChatSphere"}
                  </span>
                </div>

                <div className="user-card-status">
                  <span
                    className={
                      user.isOnline ? "status-online" : "status-offline"
                    }
                  >
                    {user.isOnline ? "Online" : "Offline"}
                  </span>
                </div>

                <span className="message-user-btn">
                  Message →
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
