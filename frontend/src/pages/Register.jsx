import { useState } from "react";
import axios from "axios";

const Register = () => {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "public",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {

            const response = await axios.post(
                "http://localhost:5000/api/auth/register",
                formData
            );

            alert(response.data.message);

        } catch (error) {

            alert(error.response.data.message);

        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#020b2d]">

            <form
                onSubmit={handleSubmit}
                className="bg-[#1e2b4a] p-8 rounded-xl w-[400px] space-y-4"
            >

                <h1 className="text-4xl font-bold text-white">
                    Register
                </h1>

                <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    onChange={handleChange}
                    className="w-full p-3 rounded bg-[#33415c] text-white outline-none"
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    onChange={handleChange}
                    className="w-full p-3 rounded bg-[#33415c] text-white outline-none"
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    onChange={handleChange}
                    className="w-full p-3 rounded bg-[#33415c] text-white outline-none"
                />

                <select
                    name="role"
                    onChange={handleChange}
                    className="w-full p-3 rounded bg-[#33415c] text-white outline-none"
                >
                    <option value="public">Public</option>
                    <option value="authority">Authority</option>
                    <option value="admin">Admin</option>
                </select>

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded"
                >
                    Register
                </button>

            </form>

        </div>
    );
};

export default Register;