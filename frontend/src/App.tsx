
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import VerifyEmailChange from './pages/VerifyEmailChange';
import Users from './pages/Users';
import Chat from './pages/Chat';

import './App.css';

interface User {
  name?: string;
  email?: string;
  role?: string;
  profilePicture?: string;
}

function getStoredUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function Home() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(getStoredUser);

  const isLoggedIn = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setMenuOpen(false);

    navigate('/login');
  };

  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          ChatSphere
        </Link>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>

          {isLoggedIn ? (
            <>
              <Link to="/users">
                Find Users
              </Link>

              <div className="user-menu">
                <button
                  className="user-menu-button"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  <span className="user-avatar">
                    {user?.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt="Profile"
                      />
                    ) : (
                      user?.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </span>

                  <span>{user?.name || 'User'}</span>
                  <span>⌄</span>
                </button>

                {menuOpen && (
                  <div className="user-dropdown">
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                    >
                      My Profile
                    </Link>

                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}

                    <button onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/signup" className="nav-cta">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <main>
        <section className="hero" id="about">
          <div className="hero-content">
            <span className="hero-tag">
              ✦ YOUR SPACE TO CONNECT
            </span>

            <h1>
              Conversations that
              <span> bring us closer.</span>
            </h1>

            <p>
              Connect with friends, collaborate with teams, and
              share moments through seamless real-time messaging.
              Everything you need to stay connected in one place.
            </p>

            <div className="hero-actions">
              <Link to="/signup" className="primary-btn">
                Start Chatting <span>→</span>
              </Link>

              <Link to="/login" className="secondary-btn">
                Sign In
              </Link>
            </div>

            <div className="hero-note">
              ✓ Simple &nbsp; ✓ Fast &nbsp; ✓ Secure
            </div>
          </div>

          <div className="hero-visual">
            <div className="chat-preview">
              <div className="chat-header">
                <div className="chat-avatar">C</div>

                <div>
                  <h3>ChatSphere</h3>
                  <span>Always connected</span>
                </div>

                <span className="online-dot">●</span>
              </div>

              <div className="chat-body">
                <p className="chat-date">TODAY</p>

                <div className="message received">
                  Hey! How's your day going? 😊
                </div>

                <div className="message sent">
                  Great! Just working on something exciting.
                </div>

                <div className="message received">
                  That's awesome! Tell me more ✨
                </div>

                <div className="message sent">
                  Building connections with ChatSphere!
                </div>
              </div>

              <div className="chat-input">
                <span>Type your message...</span>
                <span className="send-icon">➤</span>
              </div>
            </div>

            <div className="floating-card">
              <span>●</span> Online and connected
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <div className="section-heading">
            <span>WHAT MAKES US DIFFERENT</span>
            <h2>Everything you need to connect</h2>
            <p>Communication made simple, smooth and meaningful.</p>
          </div>

          <div className="feature-list">
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Real-Time Messaging</h3>
              <p>Enjoy instant conversations without delays.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Group Conversations</h3>
              <p>Bring everyone together in one group chat.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📎</div>
              <h3>Easy File Sharing</h3>
              <p>Share images and documents with ease.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Conversations</h3>
              <p>Keep your communication protected.</p>
            </div>
          </div>
        </section>

        <section className="how-section">
          <div className="section-heading">
            <span>GET STARTED</span>
            <h2>Three steps. One connected world.</h2>
          </div>

          <div className="steps">
            <div className="step-card">
              <span>01</span>
              <h3>Create your account</h3>
              <p>Sign up and make your ChatSphere profile.</p>
            </div>

            <div className="step-card">
              <span>02</span>
              <h3>Find your people</h3>
              <p>Connect with friends and teammates.</p>
            </div>

            <div className="step-card">
              <span>03</span>
              <h3>Start conversations</h3>
              <p>Chat, share and stay connected.</p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <h2>Your conversations deserve a better space.</h2>
          <p>Join ChatSphere and stay closer to the people who matter.</p>

          <Link to="/signup" className="primary-btn">
            Join ChatSphere →
          </Link>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          ChatSphere
        </Link>

        <p>Connect. Chat. Stay Together.</p>

        <span>© 2026 ChatSphere. All rights reserved.</span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminDashboard />} />

        <Route
          path="/verify-email-change"
          element={<VerifyEmailChange />}
        />

        <Route path="/users" element={<Users />} />
        <Route path="/chat/:userId" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
