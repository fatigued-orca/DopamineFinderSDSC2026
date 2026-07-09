import { useState } from "react";
import { api } from "../api/axios";
import { Link } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      console.log("Register successful!");
      console.log(response.data);
    } catch (error) {
      console.error("Register failed.");
      console.error(error);
    }
  };

  return (
    <div>
      <h1>DPMN</h1>
      <h1>Create Account</h1>

      <input
        type="text"
        placeholder="Full Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <br />
      <br />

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

      <button onClick={handleRegister}>Sign up</button>
      <p>
  Already have an account? <Link to="/">Login</Link>
</p>
    </div>
  );
}

export default Register;