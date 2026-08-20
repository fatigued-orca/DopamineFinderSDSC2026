import { useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/axios";
import dpmnLogo from "../assets/dpmn_logo.png";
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

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

    if (password.length < 8 || password.length > 128) {
      setError("Password must be between 8 and 128 characters.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Password must contain at least one letter and one number.");
      return;
    }

    setIsChanging(true);

    try {
      await api.post("/auth/reset-password", {
        token,
        password,
      });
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
          <img src={dpmnLogo} alt="DPMN" />
        </span>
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

            <form onSubmit={handleChangePassword}>
              <label htmlFor="new-password">New Password</label>
              <div className="password-field">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="New Password"
                  autoComplete="new-password"
                  required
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

              <label htmlFor="confirm-password">Re-enter Password</label>
              <div className="password-field">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter Password"
                  autoComplete="new-password"
                  required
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

              <button type="submit" disabled={isChanging}>
                {isChanging ? "Changing..." : "Change password"}
              </button>
            </form>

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
