import { useState } from "react";
import { api } from "../api/axios";
import { Link } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        try {
            const response = await api.post("/auth/login", {
              email,
              password,
            });
          
            localStorage.setItem("user", JSON.stringify(response.data));
            console.log("Saved user:", localStorage.getItem("user"));

            console.log("Login successful!");
            console.log(response.data);
          } catch (error) {
            console.error("Login failed.");
            console.error(error);
          }
      };
    return (
      <div>
        <h1>DPMN</h1>
        <h1> Stick Around</h1>
  
        <h2>Login</h2>
  
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
  
        <br />
        <br />
  
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
  
        <br />
        <br />
  
        <button type="button" onClick={handleLogin}>
            Login
        </button>
        <p>
            Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
      
    );
  }
  
  export default Login;