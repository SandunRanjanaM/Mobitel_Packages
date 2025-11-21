import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import config from "./../config";
import back from "./../images/back.png";
import "./../Components/loader.css";
import { Edit2, LogOut } from "lucide-react";
import { Proportions } from "lucide-react";
import { KeyRound } from "lucide-react";
const Account = () => {
  const [user, setUser] = useState(null);
  const [simCount, setSimCount] = useState(0);
  const [error, setError] = useState("");
  const [ProfileData, setProfileData] = useState([]);
  // 'records' holds the limited (latest 5) records for the table view
  const [records, setRecords] = useState([]);
  // 'fullRecords' holds all the records fetched and sorted
  const [fullRecords, setFullRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  // showModal controls whether the popup is visible
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Fetch both profile and records data when the component mounts
  useEffect(() => {
    fetchProfileData();
    fetchRecords();
  }, []);

  // Fetch profile data from the profile CSV URL
  const fetchProfileData = async () => {
    try {
      const response = await axios.get(config.profileCheckUrl);
      if (response.data) {
        const parsedData = parseCSV(response.data);
        setProfileData(parsedData);
      } else {
        setError("No data received from the server");
      }
    } catch (err) {
      setError("Error fetching Profile data");
      console.error("Error fetching Profile data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch records data from the records CSV URL and calculate SIM count for the logged-in user
  const fetchRecords = async () => {
    try {
      const response = await axios.get(
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1U--nFdyycaRSCbEjMzQnL5yvuM9veVtjJfGqGShnOMhb7TiwIaQA0u_kqDD5AC6ZKZDfawFYtMyy/pub?gid=711856202&single=true&output=csv"
      );
      if (response.data) {
        const parsedRecords = parseCSV(response.data);

        // Sort records by Timestamp in descending order (most recent first)
        const sortedRecords = parsedRecords.sort((a, b) => {
          const timestampA = new Date(a["Timestamp"]);
          const timestampB = new Date(b["Timestamp"]);
          return timestampB - timestampA;
        });

        // Store the full sorted records and limit the records to the latest 5 for initial display
        setFullRecords(sortedRecords);
        setRecords(sortedRecords.slice(0, 5));

        // Calculate SIM count for the logged-in user by filtering records
        // that match the user's ProfileID (from ProfileData)
        if (user && ProfileData.length > 0) {
          const currentProfile = ProfileData.find(
            (profile) => profile.Username === user.Username
          );
          if (currentProfile) {
            const userSimCount = sortedRecords.filter(
              (record) => record.ProfileID === currentProfile.ProfileID
            ).length;
            setSimCount(userSimCount);
          }
        }
      } else {
        setError("No records data received from the server");
      }
    } catch (err) {
      setError("Error fetching records data");
      console.error("Error fetching records data:", err);
    }
  };

  // In case the profile data or full records arrive later,
  // recalc SIM count once user, ProfileData, and fullRecords are available.
  useEffect(() => {
    if (user && ProfileData.length > 0 && fullRecords.length > 0) {
      const currentProfile = ProfileData.find(
        (profile) => profile.Username === user.Username
      );
      if (currentProfile) {
        const userSimCount = fullRecords.filter(
          (record) => record.ProfileID === currentProfile.ProfileID
        ).length;
        setSimCount(userSimCount);
      }
    }
  }, [user, ProfileData, fullRecords]);

  // A simple CSV parser that correctly splits rows even if fields contain commas
  const parseCSV = (csvText) => {
    if (!csvText) return [];
    const rows = csvText.split(/\r?\n/);
    if (rows.length < 2) return [];
    const headers = rows[0].split(",");
    const data = [];
    for (let i = 1; i < rows.length; i++) {
      const rowData = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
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

  // Get the logged-in user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      // Removed fetchSimCount call here since SIM count is now handled in fetchRecords (and via the useEffect below)
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Do you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("loggedInUser");
      navigate("/LoginSignUp");
    }
  };

  // Handle the click on "Load More" button by opening the modal popup
  const handleLoadMore = () => {
    setShowModal(true);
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
  if (!user) return null;

  return (
    <div className="min-h-auto w-120 sm:w-4/5 md:w-150 lg:w-200 xl:w-auto max-w-full bg-gray-900 mb-10 text-white p-4">
      {/* Internal Styles for Custom Scrollbars */}
      <style>{`
        .scrollable-container::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .scrollable-container::-webkit-scrollbar-track {
          background: #1f2937;
          border-radius: 10px;
        }
        .scrollable-container::-webkit-scrollbar-thumb {
          background: #4b5563;
          border-radius: 10px;
        }
        .scrollable-container::-webkit-scrollbar-thumb:hover {
          background: #6b7280;
        }
        .scrollable-container {
          scrollbar-width: thin;
          scrollbar-color: #4b5563 #1f2937;
        }
      `}</style>

      {/* Header */}
      <header className="flex justify-between rounded-xl items-center p-6 bg-gray-800 shadow-lg">
        {ProfileData.filter(
          (profile) => profile.Username === user.Username
        ).map((profile, index) => (
          <div key={index} className="space-y-4">
            <h2 className="text-3xl font-bold text-blue-400">
              {profile["ProfileID"]}
            </h2>
          </div>
        ))}
        <div className="flex gap-2">
          <button
            onClick={() => navigate("/EditProfile")}
            className="flex flex-row items-center justify-center px-2 py-2 lg:px-6 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
          >
            <Edit2 className="w-5 h-5 sm:w-5 sm:h-5 md:w-4 md:h-4 lg:w-4 lg:h-4 xl:w-4 xl:h-4 inline-block mr-2" />
            <span className="hidden sm:block">Edit Profile</span>{" "}
            {/* Hidden on small screens */}
          </button>

          <button
            onClick={() => navigate("/ChangePassword")}
            className="bg-yellow-600 flex flex-row items-center justify-center px-2 py-2 hover:bg-yellow-700 rounded-lg transition-all"
          >
            <KeyRound className="w-5 h-5 sm:w-5 sm:h-5 md:w-4 md:h-4 lg:w-4 lg:h-4 xl:w-5 xl:h-5 inline-block mr-2" />
            <span className="hidden sm:block">Change Password</span>{" "}
            {/* Hidden on small screens */}
          </button>

          <button
            onClick={handleLogout}
            className="flex flex-row items-center justify-center px-2 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition-all"
          >
            <LogOut className="w-5 h-5 sm:w-5 sm:h-5 md:w-4 md:h-4 lg:w-4 lg:h-4 xl:w-5 xl:h-5 inline-block mr-2" />
            <span className="hidden sm:block">Logout</span>{" "}
            {/* Hidden on small screens */}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container w-full p-6">
        <div className="flex flex-col md:flex-row gap-12">
          {/* Profile Section */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-6 w-auto h-full">
            {ProfileData.filter(
              (profile) => profile.Username === user.Username
            ).map((profile, index) => (
              <div key={index} className="space-y-4">
                {/* Profile Picture / Name */}
                <div className="flex items-center space-x-4 mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-blue-400">
                      {profile["Name"]}
                    </h1>
                  </div>
                </div>
                <div className="text-white">
                  <p>
                    <span className="font-semibold">Email:</span>{" "}
                    {profile["Email"]}
                  </p>
                  <p>
                    <span className="font-semibold">Mobile:</span>{" "}
                    {profile["Mobile"]}
                  </p>
                  <p className="mt-12 p-3 border-1 rounded-xl border-blue-600 hover hover:scale-103">
                    <div className="flex items-center gap-2">
                      <Proportions className="text-blue-400 w-6 h-6 sm:w-6 sm:h-6 md:w-15 md:h-12  xl:w-7 xl:h-7" />{" "}
                      <h1 className="text-3xl font-bold text-blue-400">
                        SIM Count
                      </h1>
                    </div>
                    Issued SIM : {simCount}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Records Section */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-6 overflow-auto w-auto">
            <h2 className="text-xl font-bold mb-4 text-center text-blue-400">
              Recent Records
            </h2>
            <div className="overflow-x-auto scrollable-container">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Timestamp
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Plan Type
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Phone
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Package
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {records
                    .filter((record) =>
                      // Only include records matching the logged-in user's ProfileID
                      ProfileData.some(
                        (profile) =>
                          profile.Username === user.Username &&
                          profile.ProfileID === record.ProfileID
                      )
                    )
                    .map((record, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-700 transition-colors"
                      >
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Timestamp"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["PlanType"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Phone"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Package Name"]}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-center">
              <button
                onClick={handleLoadMore}
                className="px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
              >
                Load More
              </button>
            </div>
          </div>
        </div>
        <Link to="/home">
          <div className="flex flex-col items-center mt-4">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-2xl font-bold shadow-md underline"
            />
          </div>
        </Link>
      </main>

      {/* Modal Popup for Full Records */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-3">
          <div className="bg-gray-800 p-4 rounded-lg shadow-lg w-full max-w-4xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-blue-400">All Records</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-red-500 hover:text-red-700"
              >
                Close
              </button>
            </div>
            <div className="overflow-auto max-h-[60vh] scrollable-container">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Timestamp
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Plan Type
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Number
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                      Package
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {fullRecords
                    .filter((record) =>
                      ProfileData.some(
                        (profile) =>
                          profile.Username === user.Username &&
                          profile.ProfileID === record.ProfileID
                      )
                    )
                    .map((record, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-700 transition-colors"
                      >
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Timestamp"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["PlanType"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Phone"]}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-300">
                          {record["Package Group"]}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Account;
