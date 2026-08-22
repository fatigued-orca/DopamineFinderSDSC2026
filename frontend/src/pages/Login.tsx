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

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectTo = getSafeRedirect(searchParams.get("redirect"));

    const handleLogin = async () => {
        setLoginError("");
        setIsLoggingIn(true);

        try {
            const response = await api.post<{ dailyLoginReward: number; loginStreak: number }>("/auth/login", {
              email,
              password,
            });
          
            console.log("Login successful!");
            console.log("Response headers:", response.headers);
            console.log("Response data:", response.data);
            sessionStorage.setItem(LOGIN_REWARD_KEY, JSON.stringify({
              reward: response.data.dailyLoginReward,
              streak: response.data.loginStreak,
            }));
            
            // Log cookies that were set (if any)
            if (response.headers && response.headers["set-cookie"]) {
              console.log("Set-Cookie headers:", response.headers["set-cookie"]);
            }
            
            navigate(redirectTo ? `/logged-in?redirect=${encodeURIComponent(redirectTo)}` : "/logged-in");
          } catch (error) {
            console.error("Login failed.");
            console.error(error);
            if (isAxiosError(error) && !error.response) {
              setLoginError("could not connect to server");
            } else {
              setLoginError("incorrect email or password");
            }
          } finally {
            setIsLoggingIn(false);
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

          <section className="login-shell" aria-label="DPMN login">
            <div className="login-stage">
              <div
                className="login-card dpmn-card dpmn-card-multicolor"
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
                onMouseLeave={() => setHoveredCardColor(null)}
              >
                <h2 className="dpmn-section-title">Welcome Back</h2>
                <p className="subtitle dpmn-supporting-text">
                  Log in to your account
                </p>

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

                <div className="login-options">
                  <label className="remember-me">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>

                  <Link className="forgot-password" to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>

                {loginError && <p className="form-error">{loginError}</p>}

                <button
                  className="dpmn-button dpmn-button-lime"
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? "Logging in..." : "Login"}
                </button>

                <p className="signup-text">
                  Don't have an account?{" "}
                  <Link to={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"}>Sign up</Link>
                </p>
              </div>
            </div>
          </section>
        </main>
        </BackgroundStickers>
      );
  }
  
  export default Login;
