import { useState } from "react";
import "./Auth.css";

type AuthProps = {
  onLogin: (token: string) => void;
};

function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // REGISTER
      if (!isLogin) {
        const registerResponse = await fetch(
          "http://127.0.0.1:8000/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name,
              email,
              password,
            }),
          }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(
            registerData.detail || "Registration failed."
          );
        }

        setSuccess("Account created successfully! Please log in.");

        setIsLogin(true);
        setName("");
        setPassword("");

        return;
      }

      // LOGIN
      const formData = new URLSearchParams();

      formData.append("username", email);
      formData.append("password", password);

      const loginResponse = await fetch(
        "http://127.0.0.1:8000/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        }
      );

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(
          loginData.detail || "Invalid email or password."
        );
      }

      // Save JWT
      localStorage.setItem("token", loginData.access_token);

      onLogin(loginData.access_token);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* LEFT SIDE */}
      <div className="auth-left">

        <div className="auth-brand">
          <div className="auth-brand-icon">⚖</div>

          <div>
            <strong>LexInsight</strong>
            <span>AI</span>
          </div>
        </div>

        <div className="auth-hero">

          <div className="auth-eyebrow">
            ✦ INTELLIGENT DOCUMENT ANALYSIS
          </div>

          <h1>
            Understand your
            <br />
            documents <span>smarter.</span>
          </h1>

          <p>
            Upload documents, generate AI-powered summaries,
            and ask questions directly from your files.
          </p>

          <div className="auth-features">
            <div>
              <span>✦</span>
              <div>
                <strong>AI Summaries</strong>
                <p>Turn lengthy documents into concise insights.</p>
              </div>
            </div>

            <div>
              <span>◉</span>
              <div>
                <strong>Ask Your Documents</strong>
                <p>Get answers based on your uploaded files.</p>
              </div>
            </div>

            <div>
              <span>⌁</span>
              <div>
                <strong>Private Workspace</strong>
                <p>Keep your documents organized in one place.</p>
              </div>
            </div>
          </div>

        </div>

        <div className="auth-footer">
          © 2026 LexInsight AI
        </div>

      </div>

      {/* RIGHT SIDE */}
      <div className="auth-right">

        <div className="auth-card">

          <div className="auth-card-header">

            <div className="auth-card-icon">
              {isLogin ? "→" : "✦"}
            </div>

            <h2>
              {isLogin
                ? "Welcome back"
                : "Create your account"}
            </h2>

            <p>
              {isLogin
                ? "Sign in to continue to your workspace."
                : "Start analyzing your documents with AI."}
            </p>

          </div>

          {error && (
            <div className="auth-message error">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-message success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <div className="input-group">
                <label>Full name</label>

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label>Email address</label>

              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                ? "Sign in →"
                : "Create account →"}
            </button>

          </form>

          <div className="auth-switch">

            <span>
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}
            </span>

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                setSuccess("");
              }}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Auth;