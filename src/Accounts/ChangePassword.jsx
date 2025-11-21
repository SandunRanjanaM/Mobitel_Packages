import React, { useState, useEffect } from "react";
import axios from "axios";

import back from "./../images/back.png";
import { useNavigate } from "react-router-dom";
import config from "./../config.js";
import { Eye, EyeOff } from "lucide-react"; // Import the eye icons
import { Link } from "react-router-dom";
const GOOGLE_SHEET_CSV_URL = config.profileCheckUrl;
const GOOGLE_SCRIPT_UPDATE_URL =
  "https://script.google.com/macros/s/AKfycbyAeN2rszvl7qJwypttkn8ZWnuCFgNp6Kbc3BziBaqrNgta2xZ0kijuy26WQ7gDcwk/exec";

const EditPassword = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordValid, setPasswordValid] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false); // State for old password visibility
  const [showNewPassword, setShowNewPassword] = useState(false); // State for new password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for confirm password visibility
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const response = await axios.get(GOOGLE_SHEET_CSV_URL);
      const parsedData = parseCSV(response.data);
      const loggedUser = JSON.parse(localStorage.getItem("loggedInUser"));
      // Find the profile using the Username (adjust if needed)
      const userProfile = parsedData.find(
        (profile) => profile.Username === loggedUser.Username
      );
      if (userProfile) {
        setProfile(userProfile);
      } else {
        setError("Profile not found");
      }
    } catch (err) {
      setError("Error fetching data");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const parseCSV = (csvText) => {
    const rows = csvText.split("\n");
    if (rows.length < 2) return [];
    const headers = rows[0].split(",");
    return rows.slice(1).map((row) => {
      const values = row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
      let obj = {};
      headers.forEach((header, index) => {
        obj[header.trim()] = values[index]
          ? values[index].trim().replace(/^"|"$/g, "")
          : "";
      });
      return obj;
    });
  };

  const handleOldPasswordChange = (e) => {
    setOldPassword(e.target.value);
  };

  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value);
    validatePassword(value);
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
  };

  // Updated validatePassword function with additional validations.
  const validatePassword = (password) => {
    // If empty, don't display any message.
    if (!password) {
      setPasswordValid(false);
      setPasswordError("");
      return;
    }
    // Check for minimum length.
    if (password.length < 8) {
      setPasswordValid(false);
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValid =
      hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChars;
    setPasswordValid(isValid);
    setPasswordError(
      isValid
        ? ""
        : "Password must contain uppercase, lowercase, numbers, and special characters."
    );
  };

  const handleUpdatePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert("New passwords do not match.");
      return;
    }
    if (!passwordValid) {
      alert("Please create a strong password.");
      return;
    }
    // Ensure the new password is different from the current one.
    if (newPassword === profile.Password) {
      alert("New password must be different from the old password.");
      return;
    }
    // Check if old password matches the profile's old password.
    if (oldPassword !== profile.Password) {
      alert("Old password is incorrect.");
      return;
    }

    try {
      // Build the update data, including the ProfileID and new password.
      const updateData = {
        ProfileID: profile.ProfileID,
        Username: profile.Username,
        Password: newPassword
      };

      const response = await axios.get(GOOGLE_SCRIPT_UPDATE_URL, {
        params: updateData
      });
      if (response.data.status === "success") {
        alert("Password updated successfully");
        navigate("/account");
      } else {
        alert("Update failed: " + response.data.message);
      }
    } catch (err) {
      console.error("Error updating password:", err.response || err);
      alert("Error updating password");
    }
  };

  if (loading)
    return (
      <div>
        <svg
          viewBox="0 0 16 16"
          height="48"
          width="48"
          class="windows-loading-spinner mt-20"
        >
          <circle r="7px" cy="8px" cx="8px"></circle>
        </svg>
      </div>
    );

  if (error)
    return (
      <div class="flex flex-col gap-2 w-60 sm:w-72 text-[10px] sm:text-xs z-50">
        <div class="error-alert cursor-default flex items-center justify-between w-full h-12 sm:h-14 rounded-lg bg-[#232531] px-[10px]">
          <div class="flex gap-2">
            <div class="text-[#d65563] bg-white/5 backdrop-blur-xl p-1 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="w-6 h-6"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                ></path>
              </svg>
            </div>
            <div>
              <p class="text-white">Error </p>
              <p class="text-gray-500">{error}</p>
            </div>
          </div>
          <Link to="/home">
            <button class="text-gray-600 hover:bg-white/10 p-1 rounded-md transition-colors ease-linear">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="w-6 h-6"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </Link>
        </div>
      </div>
    );
  if (!profile) return null;

  return (
    <div className="flex flex-col items-center justify-center text-white mt-8 px-4">
      <div className="w-full max-w-md p-8  shadow-lg rounded-2xl">
        <h2 className="text-3xl font-bold mb-8 text-center">Change Password</h2>
        <div className="space-y-6">
          {/* Old Password */}
          <div>
            <label className="block mb-2 font-bold">Old Password</label>
            <div className="relative">
              <input
                type={showOldPassword ? "text" : "password"}
                name="oldPassword"
                value={oldPassword}
                onChange={handleOldPasswordChange}
                className="bg-gray-700 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-transparent focus:border-gray-300 transition-all placeholder-gray-400"
              />
              <button
                onClick={() => setShowOldPassword(!showOldPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
              >
                {showOldPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block mb-2 font-bold">New Password</label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                value={newPassword}
                onChange={handleNewPasswordChange}
                className="bg-gray-700 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
              />
              <button
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
              >
                {showNewPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
            {/* Only display password strength message if input is not empty */}
            {newPassword && (
              <p
                className={`mt-2 text-sm ${
                  passwordValid ? "text-green-500" : "text-red-500"
                }`}
              >
                {passwordValid ? "Password is strong." : passwordError}
              </p>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block mb-2 font-bold">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className="bg-gray-700 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
              />
              <button
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleUpdatePassword}
            className="w-full mt-8 bg-blue-700 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 font-semibold"
          >
            Update Password
          </button>
        </div>
      </div>
      <div>
        {/* Back Button */}
        <Link to="/account">
          <div className="flex flex-col items-center mt-4">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-2xl font-bold shadow-md underline"
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default EditPassword;
