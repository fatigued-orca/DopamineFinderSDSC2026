import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSafeRedirect } from "../lib/authRedirect";
import dpmnLogo from "../assets/dpmn_logo.png";
import "./Login.css";

function LoggedIn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const [loginReward] = useState<{ reward: number; streak: number } | null>(() => {
    try {
      const saved = sessionStorage.getItem("dpmn_daily_login_reward");
      sessionStorage.removeItem("dpmn_daily_login_reward");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const redirectTimer = window.setTimeout(() => navigate(redirectTo || "/", { replace: true }), 1500);

    return () => window.clearTimeout(redirectTimer);
  }, [navigate, redirectTo]);

  return (
    <main className="login-page">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src={dpmnLogo} alt="DPMN" />
        </span>
      </Link>

      <section className="login-shell" aria-label="Logged in">
        <div className="login-stage">
          <span className="decor decor-star">✦</span>
          <span className="decor decor-bolt">ϟ</span>
          <span className="decor decor-spark">✦</span>

          <div className="login-card success-card">
            <div className="sparkle">✦</div>
            <h2>you&apos;ve logged in!</h2>
            {loginReward && loginReward.reward > 0 ? (
              <p className="subtitle">
                🔥 {loginReward.streak}-day streak! You earned {loginReward.reward.toFixed(2)} Dopums today.
                Taking you home...
              </p>
            ) : loginReward && loginReward.streak < 2 ? (
              <p className="subtitle">Welcome to DPMN. Log in tomorrow to start your streak. Taking you home...</p>
            ) : (
              <p className="subtitle">Welcome to DPMN. Your daily Dopums are already claimed. Taking you home...</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoggedIn;
