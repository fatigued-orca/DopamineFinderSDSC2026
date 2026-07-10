import { useState } from "react";
import { api } from "../api/axios";
import { Link } from "react-router-dom";
import "./Login.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordError("");

    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      console.log("Register successful!");
      console.log(response.data);
    } catch (error) {
      console.error("Register failed.");
      console.error(error);
    }
  };

  return (
    <main className="login-page">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src="/dpmn_logo.svg" alt="" />
        </span>
        <span>DPMN</span>
      </Link>

      <section className="login-shell" aria-label="DPMN sign up">
        <div className="login-stage">
          <span className="decor decor-star">✦</span>
          <span className="decor decor-bolt">ϟ</span>
          <span className="decor decor-spark">✦</span>

          <div className="login-card">
            <div className="sparkle">✦</div>

            <h2>Create Account</h2>
            <p className="subtitle">Sign up to get started</p>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>Email</label>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <label>Re-enter Password</label>
            <input
              type="password"
              placeholder="Re-enter Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {passwordError && <p className="form-error">{passwordError}</p>}

            <button type="button" onClick={handleRegister}>
              Sign up
            </button>

            <p className="signup-text">
              Already have an account? <Link to="/">Login</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
