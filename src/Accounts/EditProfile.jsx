import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import config from "./../config.js";
import { Link } from "react-router-dom";

import back from "./../images/back.png";
const GOOGLE_SHEET_CSV_URL = config.profileCheckUrl;
const GOOGLE_SCRIPT_UPDATE_URL =
  "https://script.google.com/macros/s/AKfycbxKM0VvrL4a80OAPZ_nfKf99rwgVrAVF4z9QLOLp-LDECUmsSZ7418l5dpUHl-_ejA/exec";

const EditProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // List of columns that you want to update
  const fields = ["Name", "NIC", "Mobile", "Address", "Email"];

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

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      // Build an object that includes the ProfileID and only the allowed fields
      const updateData = { ProfileID: profile.ProfileID };
      fields.forEach((key) => {
        updateData[key] = profile[key];
      });

      const response = await axios.get(GOOGLE_SCRIPT_UPDATE_URL, {
        params: updateData
      });
      if (response.data.status === "success") {
        alert("Profile updated successfully");
        navigate("/account");
      } else {
        alert("Update failed: " + response.data.message);
      }
    } catch (err) {
      console.error("Error updating profile:", err.response || err);
      alert("Error updating profile");
    }
  };

  if (loading)
    return (
      <div>
        <svg
          viewBox="0 0 16 16"
          height="48"
          width="48"
          className="windows-loading-spinner mt-20"
        >
          <circle r="7px" cy="8px" cx="8px"></circle>
        </svg>
      </div>
    );

  if (error)
    return (
      <div className="flex flex-col gap-2 w-60 sm:w-72 text-[10px] sm:text-xs z-50">
        <div className="error-alert cursor-default flex items-center justify-between w-full h-12 sm:h-14 rounded-lg bg-[#232531] px-[10px]">
          <div className="flex gap-2">
            <div className="text-[#d65563] bg-white/5 backdrop-blur-xl p-1 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                ></path>
              </svg>
            </div>
            <div>
              <p className="text-white">Error </p>
              <p className="text-gray-500">{error}</p>
            </div>
          </div>
          <Link to="/home">
            <button className="text-gray-600 hover:bg-white/10 p-1 rounded-md transition-colors ease-linear">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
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
      <div className=" p-8 rounded-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold mb-8 text-center">Edit Profile</h2>
        <div className="space-y-6">
          {fields.map((key) => (
            <div key={key}>
              <label className="block mb-2 font-bold">{key}</label>
              <input
                type="text"
                name={key}
                value={profile[key] || ""}
                onChange={handleChange}
                className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
              />
            </div>
          ))}
          <button
            onClick={handleUpdate}
            className="w-full mt-8 bg-blue-700 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 font-semibold"
          >
            Update Profile
          </button>
        </div>
      </div>

      {/* Back Button */}
      <div>
        <Link to="/account">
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

export default EditProfile;
