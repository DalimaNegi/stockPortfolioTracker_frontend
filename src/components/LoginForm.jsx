import React, { useState } from 'react';
import Polygon from '../assets/Subtract.png';
import { useNavigate} from 'react-router-dom';
import axios from 'axios';
import { AuthData } from '../contexts/AuthHandler';
const LoginForm = () => {
  const navigate=useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const {login} = AuthData()

  const handleLogin = async (e) => {
  e.preventDefault();
  try{
    const loginCheck = login(email, password)
    if (loginCheck){
      navigate("/Dashboard")
    }else{
      throw new Error("Something Went Wrong!!!")
    }
  }catch(err){
    console.error(err)
  }
};

  return (
    <div className="flex h-screen w-full font-inter">
      {/* Left: Form Section */}
      <div className="w-1/2 flex flex-col justify-center items-center px-10 bg-white relative">
        <div className="w-full max-w-md">
          {/* Heading */}
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-gray-900">StockPortFolio</h1>
            <p className="text-base text-gray-500 mt-1">Login to analyze smarter, invest better.</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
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
              placeholder="Your password"
            />

            <button
              type="submit"
              className="w-full bg-gray-950 hover:bg-cyan-600 text-white font-medium py-2 rounded-md transition"
            >
              Login
            </button>
          </form>

          {/* Switch to Sign Up */}
          <div className="text-center mt-6 text-sm">
            New here?{" "}
            <span className="text-cyan-600 cursor-pointer hover:underline"
            onClick={()=>{navigate("/Signup")}}>
              Sign up
            </span>
          </div>
        </div>
      </div>

      {/* Right: Decorative Panel */}
      <div className="w-1/2 h-full bg-gray-950 relative">
        <img src={Polygon} alt="Decorative" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gray-950/40"></div>
      </div>
    </div>
  );
};

// Reusable Input Field Component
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

export default LoginForm;
