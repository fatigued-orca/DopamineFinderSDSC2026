import { useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/axios";
import "./Login.css";

function ChangePassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isChanging, setIsChanging] = useState(false);

  const handleChangePassword = async () => {
    const token = searchParams.get("token");
    setMessage("");
    setError("");

    if (!token) {
      setError("password reset link is missing");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsChanging(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token,
        password,
      });
      localStorage.setItem("user", JSON.stringify(response.data));
      setMessage("Password changed.");
      navigate("/logged-in");
    } catch (requestError) {
      console.error("Password change failed.");
      console.error(requestError);
      if (isAxiosError(requestError) && !requestError.response) {
        setError("could not connect to server");
      } else if (isAxiosError(requestError) && requestError.response?.data?.error) {
        setError(requestError.response.data.error);
      } else {
        setError("could not change password");
      }
    } finally {
      setIsChanging(false);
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

      <section className="login-shell" aria-label="Change password">
        <div className="login-stage">
          <span className="decor decor-star">✦</span>
          <span className="decor decor-bolt">ϟ</span>
          <span className="decor decor-spark">✦</span>

          <div className="login-card forgot-card">
            <div className="sparkle">✦</div>

            <h2>Change Password</h2>
            <p className="subtitle">Choose a new password for your account</p>

            <label>New Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((isVisible) => !isVisible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label>Re-enter Password</label>
            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowConfirmPassword((isVisible) => !isVisible)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {message && <p className="form-note">{message}</p>}
            {error && <p className="form-error">{error}</p>}

            <button type="button" onClick={handleChangePassword} disabled={isChanging}>
              {isChanging ? "Changing..." : "Change password"}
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

export default ChangePassword;
