import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import config from "../config";
import back from "./../images/back.png";
import { Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // State to manage password visibility
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Fetch the CSV data
      const response = await axios.get(config.profileCheckUrl);
      console.log("CSV Response:", response.data);
      // Parse the CSV data
      const profiles = parseCSV(response.data);
      console.log("Parsed Profiles:", profiles);
      // Find the user with matching username and password
      const user = profiles.find(
        (profile) =>
          profile.Username === username && profile.Password === password
      );
      if (user) {
        // Store user data in localStorage
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        // Navigate to the account page with user data
        navigate("/home", { state: { user } });
      } else {
        setError("Invalid username or password");
      }
    } catch (err) {
      setError("Error logging in. Please try again.");
      console.error("Error logging in:", err);
    }
  };

  const parseCSV = (csvText) => {
    const rows = csvText.split(/\r?\n/);
    const headers = rows[0].split(",");
    const data = [];
    for (let i = 1; i < rows.length; i++) {
      const rowData = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Split row by comma, ignoring commas inside quotes
      if (rowData.length === headers.length) {
        const rowObject = {};
        for (let j = 0; j < headers.length; j++) {
          rowObject[headers[j].trim()] = rowData[j]
            .trim()
            .replace(/^"(.*)"$/, "$1");
        }
        data.push(rowObject);
      }
    }
    return data;
  };

  return (
    <div className="flex flex-col items-center justify-center text-white mt-19">
      <h1 className="text-3xl font-bold mb-8">Login</h1>
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="px-4 py-2 bg-gray-800 rounded-lg"
        />
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-2 bg-gray-800 rounded-lg w-full"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
          >
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
        >
          Login
        </button>
      </form>

      {/* Sign Up Option */}
      <div className="mt-4 text-sm">
        <p>
          Don't you have an account ?{" "}
          <Link to="/signup" className="text-blue-500  hover:underline">
            Sign Up
          </Link>
        </p>
      </div>

      {/* Back button */}
      <div>
        <Link to="/LoginSignUp">
          <div className="flex flex-col items-center mt-4 mb-12">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold shadow-md underline"
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Login;
