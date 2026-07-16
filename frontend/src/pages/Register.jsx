import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return toast.warning("Passwords do not match.");
    }

    try {
      const response = await API.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      toast.success(
        response.data.message || "Registration successful!"
      );

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      navigate("/login");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Registration failed"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans tracking-tight w-full overflow-x-hidden">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800/80 p-6 md:p-8 rounded-2xl w-full max-w-md mx-auto shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

        <div className="mb-6 border-b border-slate-800/80 pb-6 text-center">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 mb-2">
            Create Account
          </h1>

          <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed px-2">
            Every new account is created as a{" "}
            <span className="text-cyan-400 font-semibold">
              Public User
            </span>
            . Additional permissions granted by Admin.
          </p>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50"
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Secure Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50"
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Verify Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-slate-800/80 text-white text-sm outline-none border border-slate-700/50"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white p-3 rounded-xl transition-all font-semibold text-sm mt-6 shadow-lg"
        >
          Initialize Registration
        </button>

        <p className="text-center text-slate-400 text-xs mt-6">
          Already authorized?{" "}
          <Link
            to="/login"
            className="text-cyan-400 font-medium"
          >
            Authenticate Here
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;