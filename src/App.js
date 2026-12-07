import React, { useState } from "react";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";

function App() {
  const [username, setUsername] = useState(() => localStorage.getItem("username"));

  const login = (name) => {
    localStorage.setItem("username", name);
    setUsername(name);
  };

  const logout = () => {
    localStorage.removeItem("username");
    setUsername(null);
  };

  return username ? <Dashboard username={username} onLogout={logout} /> : <LoginPage onLogin={login} />;
}

export default App;
