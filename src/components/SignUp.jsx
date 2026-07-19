import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Polygon from "../assets/Subtract.png";
import serverApi from "./utils/ApiHandler";

const SignUp = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await serverApi.post("/auth/register",
        {
          name,
          email,
          password,
        },
        { headers: { "Content-Type": "application/json" } },
      );

      console.log("Signup Success:", res.data);
      navigate("/login");
    } catch (err) {
      console.error("Signup Error:", err);
      setError("Sign-up failed. Try again!");
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden font-inter">
      {/* Left: Form Section */}
      <div className="w-1/2 flex flex-col justify-center items-center px-10 bg-white relative">
        <div className="min-w-10/12 max-w-2xl">
          <div className="text-center mb-6">
            <p className="text-gray-600">WELCOME TO</p>
            <h1 className="text-4xl font-bold text-gray-900">StockPortFolio</h1>
            <p className="text-base text-gray-500 mt-1">
              You're one step away from market mastery.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
            <InputField
              label="Name"
              value={name}
              setValue={setName}
              placeholder="Your name"
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              setValue={setEmail}
              placeholder="you@example.com"
            />
            <InputField
              label="Password"
              type="password"
              value={password}
              setValue={setPassword}
              placeholder="Create a password"
            />

            <div className="text-center mt-2">
              <button
                type="submit"
                className="w-full py-2 px-4 bg-gray-950 hover:bg-cyan-600 text-white font-medium rounded-md transition"
              >
                Sign Up
              </button>
            </div>
          </form>

          {error && (
            <p className="text-red-500 text-sm mt-3 text-center">{error}</p>
          )}

          <div className="text-center mt-4 text-sm">
            Already have an account?{" "}
            <span
              className="text-cyan-600 cursor-pointer hover:underline"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </div>
        </div>
      </div>

      {/* Right: Image Section */}
      <div className="w-1/2 h-full bg-gray-950 relative">
        <img
          src={Polygon}
          alt="Design"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gray-950/40"></div>
      </div>
    </div>
  );
};

// Input Field
const InputField = ({ label, value, setValue, placeholder, type = "text" }) => (
  <div>
    <label className="block text-sm text-gray-700 pl-1 mb-1">{label}</label>
    <input
      type={type}
      className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      required
    />
  </div>
);

export default SignUp;
