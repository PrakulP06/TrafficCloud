import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

// Step 2: Import the toast function
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post("/auth/login", formData);
      login(response.data);
      
      // Optional: Add a smooth success notification on successful authentication
      toast.success("Login successful");
      
      navigate("/dashboard");
    } catch (error) { 
      // Step 3: Replace standard alert with toast.error
      toast.error(error.response?.data?.message || "Invalid email or password"); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans tracking-tight w-full overflow-x-hidden">
      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800/80 p-6 md:p-8 rounded-2xl w-full max-w-md mx-auto shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
        <div className="mb-6 border-b border-slate-800/80 pb-6 text-center">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 mb-2">System Login</h1>
          <p className="text-xs text-slate-400 leading-relaxed px-2">Authenticate your credentials to access the <span className="text-cyan-400 font-semibold">Traffic Control</span> dashboard.</p>
        </div>
        <div className="space-y-4">
          <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50 focus:border-cyan-500 transition" required />
          <input type="password" name="password" placeholder="Secure Password" value={formData.password} onChange={handleChange} className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50 focus:border-cyan-500 transition" required />
        </div>
        <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white p-3 rounded-xl transition-all font-semibold text-sm mt-6 shadow-lg">Authenticate</button>
        <p className="text-center text-slate-400 text-xs mt-6">Don't have an access node? <Link to="/register" className="text-cyan-400 font-medium hover:text-cyan-300">Register Here</Link></p>
      </form>
    </div>
  );
};

export default Login;
