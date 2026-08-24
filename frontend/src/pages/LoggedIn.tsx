import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSafeRedirect } from "../lib/authRedirect";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { DPMNcoloring } from "../lib/dpmncoloring";
import dpmnLogo from "../assets/dpmn_logo.png";
import "./Login.css";

function LoggedIn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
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
    <BackgroundStickers isDark={false} hoverColor={hoveredCardColor}>
    <main className="login-page login-page--sky">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src={dpmnLogo} alt="DPMN" />
        </span>
      </Link>

      <section className="login-shell" aria-label="Logged in">
        <div className="login-stage">
          <div
            className="login-card success-card dpmn-card dpmn-card-multicolor"
            onMouseEnter={() => setHoveredCardColor(DPMNcoloring.lime)}
            onMouseLeave={() => setHoveredCardColor(null)}
          >
            <h2 className="dpmn-section-title">you&apos;ve logged in!</h2>
            {loginReward && loginReward.reward > 0 ? (
              <p className="subtitle dpmn-supporting-text">
                🔥 {loginReward.streak}-day streak! You earned {loginReward.reward.toFixed(2)} Dopums today.
                Taking you home...
              </p>
            ) : loginReward && loginReward.streak < 2 ? (
              <p className="subtitle dpmn-supporting-text">
                Welcome to DPMN. Log in tomorrow to start your streak. Taking you home...
              </p>
            ) : (
              <p className="subtitle dpmn-supporting-text">
                Welcome to DPMN. Your daily Dopums are already claimed. Taking you home...
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
    </BackgroundStickers>
  );
}

export default LoggedIn;
