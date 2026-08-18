import { useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../api/axios";
import { Link } from "react-router-dom";
import dpmnLogo from "../assets/dpmn_logo.png";
import "./Login.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleReset = async () => {
    setMessage("");
    setError("");
    setIsSending(true);

    try {
      const response = await api.post("/auth/forgot-password", { email });
      setMessage(response.data.message);
    } catch (requestError) {
      console.error("Password reset request failed.");
      console.error(requestError);
      if (isAxiosError(requestError) && !requestError.response) {
        setError("could not connect to server");
      } else {
        setError("could not send reset email");
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="login-page">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src={dpmnLogo} alt="DPMN" />
        </span>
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
            {error && <p className="form-error">{error}</p>}

            <button type="button" onClick={handleReset} disabled={isSending}>
              {isSending ? "Sending..." : "Send reset link"}
            </button>

            <p className="signup-text">
              Remember your password? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
