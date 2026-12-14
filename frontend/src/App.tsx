
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import './App.css'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2>ChatSphere</h2>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="/login">Login</a>
          <a href="/signup">Get Started</a>
        </div>
      </nav>

      <main className="hero">
        <h1>Connect. Chat. Stay Together.</h1>
        <p>
          Experience seamless real-time conversations with your friends
          and teams.
        </p>
        <a href="/signup" className="primary-btn">Start Chatting</a>
      </main>

      <section id="features" className="features">
        <h2>Why ChatSphere?</h2>
        <div className="feature-list">
          <div className="feature-card">
            <h3>Real-Time Messaging</h3>
            <p>Send and receive messages instantly.</p>
          </div>
          <div className="feature-card">
            <h3>Group Conversations</h3>
            <p>Stay connected with your groups.</p>
          </div>
          <div className="feature-card">
            <h3>Secure Chat</h3>
            <p>Your conversations matter to us.</p>
          </div>
        </div>
      </section>
    </div>
  )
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
      </Routes>
    </BrowserRouter>
  )
}

export default App
