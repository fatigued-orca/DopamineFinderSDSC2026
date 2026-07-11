import { useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
    type GoogleChooserUser = {
      id: string;
      email: string;
      name?: string;
    };

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [googleUsers, setGoogleUsers] = useState<GoogleChooserUser[]>([]);
    const [showGoogleChooser, setShowGoogleChooser] = useState(false);
    const [isLoadingGoogleUsers, setIsLoadingGoogleUsers] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async () => {
        setLoginError("");
        setIsLoggingIn(true);

        try {
            const response = await api.post("/auth/login", {
              email,
              password,
            });
          
            localStorage.setItem("user", JSON.stringify(response.data));
            console.log("Saved user:", localStorage.getItem("user"));

            console.log("Login successful!");
            console.log(response.data);
            navigate("/logged-in");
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

    const handleGoogleChooserOpen = async () => {
      setLoginError("");
      setIsLoadingGoogleUsers(true);

      try {
        const response = await api.get<GoogleChooserUser[]>("/auth/google-users");
        setGoogleUsers(response.data);
        setShowGoogleChooser(true);
      } catch (error) {
        console.error("Google chooser failed.");
        console.error(error);
        if (isAxiosError(error) && !error.response) {
          setLoginError("could not connect to server");
        } else {
          setLoginError("could not load Google accounts");
        }
      } finally {
        setIsLoadingGoogleUsers(false);
      }
    };

    const handleGoogleChooserLogin = async (selectedEmail: string) => {
      setLoginError("");
      setIsLoggingIn(true);

      try {
        const response = await api.post("/auth/google-login", {
          email: selectedEmail,
        });
        localStorage.setItem("user", JSON.stringify(response.data));
        navigate("/logged-in");
      } catch (error) {
        console.error("Google login failed.");
        console.error(error);
        if (isAxiosError(error) && !error.response) {
          setLoginError("could not connect to server");
        } else {
          setLoginError("could not sign in with Google");
        }
      } finally {
        setIsLoggingIn(false);
        setShowGoogleChooser(false);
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
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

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

                <div className="auth-divider">
                  <span>or</span>
                </div>

                <button
                  className="google-login"
                  type="button"
                  onClick={handleGoogleChooserOpen}
                  disabled={isLoadingGoogleUsers}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285f4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34a853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#fbbc05"
                      d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
                    />
                    <path
                      fill="#ea4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38z"
                    />
                  </svg>
                  <span>{isLoadingGoogleUsers ? "Loading accounts..." : "Sign in with Google"}</span>
                </button>

                {showGoogleChooser && (
                  <div className="google-chooser">
                    <div className="google-chooser-header">
                      <strong>Choose an account</strong>
                      <button type="button" onClick={() => setShowGoogleChooser(false)}>
                        ×
                      </button>
                    </div>

                    {googleUsers.length === 0 ? (
                      <p className="google-empty">No accounts yet. Create one first.</p>
                    ) : (
                      googleUsers.map((user) => (
                        <button
                          className="google-account"
                          type="button"
                          key={user.id}
                          onClick={() => handleGoogleChooserLogin(user.email)}
                          disabled={isLoggingIn}
                        >
                          <span>{user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}</span>
                          <div>
                            {user.name && <strong>{user.name}</strong>}
                            <small>{user.email}</small>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
      
                <p className="signup-text">
                  Don't have an account?{" "}
                  <Link to="/register">Sign up</Link>
                </p>
              </div>
            </div>
          </section>
        </main>
      );
  }
  
  export default Login;
