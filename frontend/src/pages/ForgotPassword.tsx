import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = () => {
    setMessage("If this email exists, a reset link will be sent.");
  };

  return (
    <main className="login-page">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src="/dpmn_logo.svg" alt="" />
        </span>
        <span>DPMN</span>
      </Link>

      <section className="login-shell" aria-label="Forgot password">
        <div className="login-stage">
          <span className="decor decor-star">✦</span>
          <span className="decor decor-bolt">ϟ</span>
          <span className="decor decor-spark">✦</span>

          <div className="login-card forgot-card">
            <div className="sparkle">✦</div>

            <h2>Forgot Password?</h2>
            <p className="subtitle">
              Enter your email and we&apos;ll send reset instructions
            </p>

            <label>Email</label>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {message && <p className="form-note">{message}</p>}

            <button type="button" onClick={handleReset}>
              Send reset link
            </button>

            <p className="signup-text">
              Remember your password? <Link to="/">Login</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
