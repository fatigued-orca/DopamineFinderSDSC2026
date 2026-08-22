import { useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../api/axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSafeRedirect } from "../lib/authRedirect";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { DPMNcoloring } from "../lib/dpmncoloring";
import dpmnLogo from "../assets/dpmn_logo.png";
import "./Login.css";

const LOGIN_REWARD_KEY = "dpmn_daily_login_reward";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setPasswordError("Password must be between 8 and 128 characters.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setPasswordError("Password must contain at least one letter and one number.");
      return;
    }

    setPasswordError("");
    setIsRegistering(true);

    try {
      const response = await api.post<{ dailyLoginReward: number; loginStreak: number }>("/auth/register", {
        name,
        email,
        password,
      });

      console.log("Register successful!");
      console.log(response.data);
      sessionStorage.setItem(LOGIN_REWARD_KEY, JSON.stringify({
        reward: response.data.dailyLoginReward,
        streak: response.data.loginStreak,
      }));
      navigate(redirectTo ? `/logged-in?redirect=${encodeURIComponent(redirectTo)}` : "/logged-in");
    } catch (error) {
      console.error("Register failed.");
      console.error(error);
      if (isAxiosError(error) && !error.response) {
        setPasswordError("could not connect to server");
      } else if (isAxiosError(error) && error.response?.status === 409) {
        setPasswordError("email is already registered");
      } else if (isAxiosError(error) && error.response?.data?.error) {
        setPasswordError(error.response.data.error);
      } else {
        setPasswordError("could not create account");
      }
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
    <main className="login-page login-page--sky">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src={dpmnLogo} alt="DPMN" />
        </span>
      </Link>

      <section className="login-shell" aria-label="DPMN sign up">
        <div className="login-stage">
          <div
            className="login-card dpmn-card dpmn-card-multicolor"
            onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
            onMouseLeave={() => setHoveredCardColor(null)}
          >
            <h2 className="dpmn-section-title">Create Account</h2>
            <p className="subtitle dpmn-supporting-text">Sign up to get started</p>

            <label className="dpmn-label">Full Name</label>
            <input
              className="dpmn-input"
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label className="dpmn-label">Email</label>
            <input
              className="dpmn-input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label className="dpmn-label">Password</label>
            <div className="password-field">
              <input
                className="dpmn-input"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                className="password-toggle dpmn-button dpmn-button-outline-pink dpmn-button-small"
                type="button"
                onClick={() => setShowPassword((isVisible) => !isVisible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label className="dpmn-label">Re-enter Password</label>
            <div className="password-field">
              <input
                className="dpmn-input"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                className="password-toggle dpmn-button dpmn-button-outline-pink dpmn-button-small"
                type="button"
                onClick={() => setShowConfirmPassword((isVisible) => !isVisible)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {passwordError && <p className="form-error">{passwordError}</p>}

            <button className="dpmn-button dpmn-button-lime" type="button" onClick={handleRegister} disabled={isRegistering}>
              {isRegistering ? "Creating account..." : "Sign up"}
            </button>

            <p className="signup-text">
              Already have an account? <Link to={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}>Login</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
    </BackgroundStickers>
  );
}

export default Register;
