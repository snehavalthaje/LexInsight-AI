import { useState } from "react";

import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";

import "./App.css";

type Page = "login" | "register" | "dashboard";

function App() {
  const [page, setPage] = useState<Page>(() => {
    const token = localStorage.getItem("access_token");

    if (token) {
      return "dashboard";
    }

    return "login";
  });

  const handleLogin = () => {
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setPage("login");
  };

  if (page === "login") {
    return (
      <Login
        onLogin={handleLogin}
        onRegister={() => setPage("register")}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onRegisterSuccess={() => setPage("login")}
        onLogin={() => setPage("login")}
      />
    );
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;