import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function LoggedIn() {
  const navigate = useNavigate();

  useEffect(() => {
    const redirectTimer = window.setTimeout(() => navigate("/", { replace: true }), 1500);

    return () => window.clearTimeout(redirectTimer);
  }, [navigate]);

  return (
    <main className="login-page">
      <Link className="auth-brand" to="/" aria-label="DPMN home">
        <span className="auth-logo">
          <img src="/dpmn_logo.svg" alt="" />
        </span>
        <span>DPMN</span>
      </Link>

      <section className="login-shell" aria-label="Logged in">
        <div className="login-stage">
          <span className="decor decor-star">✦</span>
          <span className="decor decor-bolt">ϟ</span>
          <span className="decor decor-spark">✦</span>

          <div className="login-card success-card">
            <div className="sparkle">✦</div>
            <h2>you&apos;ve logged in!</h2>
            <p className="subtitle">Welcome to DPMN. Taking you home...</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoggedIn;
