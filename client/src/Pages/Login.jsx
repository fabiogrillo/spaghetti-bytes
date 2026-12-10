import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doLogin } from "../Api";
import SEO from "../Components/SEO";

// Admin login. One person uses it; it should be quick and say plainly what
// went wrong.
const Login = ({ setAuthenticated, setUsername }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await doLogin(email, password);
      setAuthenticated(true);
      setUsername(data.username);
      navigate("/manager");
    } catch (err) {
      setError(
        /too many/i.test(err?.message || "")
          ? "Too many attempts. Wait 15 minutes and try again."
          : "Wrong email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-5 md:px-8 pt-12 md:pt-20 pb-24">
      <SEO title="Admin login" description="Admin area." />
      <div className="mx-auto max-w-md">
        <h1 className="font-display font-extrabold text-4xl leading-tight" style={{ fontStretch: "108%" }}>
          Admin login
        </h1>
        <p className="mt-3" style={{ color: "var(--sb-muted)" }}>
          For the person who writes here. Readers don&rsquo;t need an account.
        </p>

        <form onSubmit={handleLogin} className="sb-block p-6 mt-8 space-y-5">
          <div>
            <label htmlFor="login-email" className="sb-label">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              className="sb-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="sb-label">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="sb-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>

          {error && (
            <p id="login-error" role="alert" className="sb-error-text">{error}</p>
          )}

          <button type="submit" disabled={loading} className="sb-block sb-press sb-action sb-btn w-full">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
