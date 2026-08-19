import { useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../api/axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSafeRedirect } from "../lib/authRedirect";
import dpmnLogo from "../assets/dpmn_logo.png";
import "./Login.css";

const LOGIN_REWARD_KEY = "dpmn_daily_login_reward";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [isLoggingIn, setIsLoggingIn] = useState(false);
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
        <main className="login-page">
          <Link className="auth-brand" to="/" aria-label="DPMN home">
            <span className="auth-logo">
              <img src={dpmnLogo} alt="DPMN" />
            </span>
          </Link>

          <section className="login-shell" aria-label="DPMN login">
            <div className="login-stage">
              <span className="decor decor-star">✦</span>
              <span className="decor decor-bolt">ϟ</span>
              <span className="decor decor-spark">✦</span>

              <div className="login-card">
                <div className="sparkle">✦</div>
      
                <h2>Welcome Back</h2>
                <p className="subtitle">
                  Log in to your account
                </p>
      
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
      
                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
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
      
                <button type="button" onClick={handleLogin} disabled={isLoggingIn}>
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
      );
  }
  
  export default Login;
