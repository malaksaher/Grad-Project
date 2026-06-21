import { useState } from "react";
import { useNavigate } from "react-router-dom";
import img1 from "../../../assets/img1.svg";
import { loginUser } from "../../../api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    try {
      const response = await loginUser({ email, password });
      const user = response.data.user;

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("isLoggedIn", "true");
      setError("");
      navigate("/explore");
    } catch (err) {
      const message = err.response?.data?.error || "Login failed. Check your credentials.";
      setError(message);
    }
  };

  return (
    <div className="bg-gray-100 flex items-center justify-center min-h-screen px-4">
      <div className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-lg text-center">
        <img src={img1} alt="login" className="w-40 mx-auto mb-6" />
        <h1 className="text-xl font-semibold mb-6">Glad to meet you again!</h1>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <input
          type="text"
          placeholder="Email"
          className="w-full p-3 rounded-xl bg-gray-100 outline-none mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 rounded-xl bg-gray-100 outline-none mb-6"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleLogin}
          className="w-full bg-teal-500 text-white py-3 rounded-full font-semibold hover:bg-teal-600 transition"
        >
          SIGN IN NOW
        </button>
        <div className="flex items-center my-6">
          <div className="flex-grow h-px bg-gray-300"></div>
          <span className="mx-2 text-xs text-gray-400">Or continue with</span>
          <div className="flex-grow h-px bg-gray-300"></div>
        </div>
        <div className="flex justify-between">
          <button className="bg-black text-white w-16 h-10 rounded-lg">G</button>
          <button className="bg-black text-white w-16 h-10 rounded-lg"></button>
          <button className="bg-black text-white w-16 h-10 rounded-lg">f</button>
        </div>
        <p className="mt-6 text-sm">
          <span>doesn't have an account? </span>
          <span
            onClick={() => navigate("/")}
            className="text-teal-500 font-semibold cursor-pointer"
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}