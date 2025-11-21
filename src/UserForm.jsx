import React, { useState, useEffect } from "react";
import axios from "axios";
import config from "./config.js";
import BG from "./images/bg.jpg";
import back from "./images/back.png";
import { Link } from "react-router-dom";
import "./Components/loader.css";
import ReactModal from "react-modal";

const PackageFinder = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [prepaidData, setPrepaidData] = useState([]);
  const [postpaidData, setPostpaidData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("prepaid");

  // Filter states
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [budget, setBudget] = useState("");
  const [packageTypes, setPackageTypes] = useState([]);
  const [jobField, setJobField] = useState("");
  const [ageRange, setAgeRange] = useState("");

  // Define modal styles (if you want to reuse them)
  const customStyles = {
    content: {
      top: "50%",
      left: "50%",
      right: "auto",
      bottom: "auto",
      marginRight: "-50%",
      transform: "translate(-50%, -50%)",
      backgroundColor: "#1A2238",
      color: "white",
      border: "2px solid #0047df",
      borderRadius: "10px",
      padding: "20px"
    },
    overlay: {
      backgroundColor: "rgba(0, 0, 0, 0.75)"
    }
  };

  const platforms = {
    prepaid: [
      "Facebook",
      "WhatsApp",
      "YouTube",
      "Instagram",
      "FB Messenger",
      "Tiktok",
      "SnapChat",
      "Google Maps",
      "MS Teams",
      "Office 365",
      "Zoom",
      "mLearning",
      "SLT Lynked",
      "SLT eSiphala",
      "Uber",
      "Waze",
      "Linkedin",
      "Imo",
      "Viber",
      "X"
    ],
    postpaid: [
      "Facebook",
      "WhatsApp",
      "YouTube",
      "Instagram",
      "Tiktok",
      "SnapChat",
      "Google Maps",
      "MS Teams",
      "Office 365",
      "Zoom",
      "mLearning",
      "SLT Lynked",
      "SLT eSiphala",
      "Google Meet",
      "Netflix",
      "Amazon",
      "Prime Video",
      "Iflix",
      "Zee5",
      "PeoTV GO"
    ]
  };

  useEffect(() => {
    fetchCSVData();
  }, []);

  const fetchCSVData = () => {
    const prepaidUrl = config.prepaidUrl;
    const postpaidUrl = config.postpaidUrl;
    Promise.all([axios.get(prepaidUrl), axios.get(postpaidUrl)])
      .then(([prepaidResponse, postpaidResponse]) => {
        const prepaidParsedData = parseCSV(prepaidResponse.data);
        const postpaidParsedData = parseCSV(postpaidResponse.data);

        const prepaidWithType = prepaidParsedData.map((item) => ({
          ...item,
          planType: "prepaid"
        }));
        const postpaidWithType = postpaidParsedData.map((item) => ({
          ...item,
          planType: "postpaid"
        }));

        setPrepaidData(prepaidWithType);
        setPostpaidData(postpaidWithType);
        // Default filteredData to the active tab's data
        setFilteredData(
          activeTab === "prepaid" ? prepaidWithType : postpaidWithType
        );
        setLoading(false);
      })
      .catch((error) => {
        setError("Error fetching CSV data");
        setLoading(false);
        console.error("Error fetching CSV data:", error);
      });
  };

  function parseCSV(csvText) {
    const rows = csvText.split(/\r?\n/);
    const headers = rows[0].split(",").map((header) => header.trim());
    const data = [];

    for (let i = 1; i < rows.length; i++) {
      if (!rows[i].trim()) continue;
      const rowData = rows[i].split(",");
      if (rowData.length < headers.length) continue;
      const rowObject = {};
      for (let j = 0; j < headers.length; j++) {
        rowObject[headers[j]] = rowData[j] ? rowData[j].trim() : "";
      }
      data.push(rowObject);
    }
    return data;
  }

  const extractNumericPrice = (priceStr) => {
    if (!priceStr) return 0;
    const numericStr = priceStr.replace(/[^\d.]/g, "");
    return parseFloat(numericStr) || 0;
  };

  const applyFilters = () => {
    const currentData = activeTab === "prepaid" ? prepaidData : postpaidData;
    let filtered = [...currentData];

    // Filter by selected platforms
    if (selectedPlatforms.length > 0) {
      filtered = filtered.filter((item) => {
        return selectedPlatforms.some(
          (platform) => item[platform]?.toLowerCase() === "yes"
        );
      });
    }

    // Filter by budget
    if (budget && budget !== "val1") {
      let minPrice = 0;
      let maxPrice = Infinity;

      switch (budget) {
        case "val2":
          maxPrice = 100;
          break;
        case "val3":
          minPrice = 100;
          maxPrice = 500;
          break;
        case "val4":
          minPrice = 500;
          maxPrice = 1000;
          break;
        case "val5":
          minPrice = 1000;
          maxPrice = 3000;
          break;
        case "val6":
          minPrice = 3000;
          break;
        default:
          break;
      }

      const priceField =
        activeTab === "prepaid" ? "Price (Rs:)" : "Price (Rs:)";
      filtered = filtered.filter((item) => {
        const itemPrice = extractNumericPrice(item[priceField]);
        return itemPrice >= minPrice && itemPrice <= maxPrice;
      });
    }

    // Filter by package types
    if (packageTypes.length > 0) {
      filtered = filtered.filter((item) => {
        return packageTypes.every((type) => {
          if (type === "Data Only") {
            // Check for Data Only packages
            return (
              item["Voice Availability"]?.toLowerCase() === "no" &&
              item["SMS Availability"]?.toLowerCase() === "no" &&
              item["Data Availability"]?.toLowerCase() === "yes"
            );
          } else {
            // Handle Voice and SMS as before
            const availabilityField =
              type === "Voice" ? "Voice Availability" : "SMS Availability";
            return item[availabilityField]?.toLowerCase() === "yes";
          }
        });
      });
    }

    setFilteredData(filtered);
    setIsModalOpen(true); // Open the modal after applying filters
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedPlatforms([]);
    setBudget("");
    setPackageTypes([]);
    setJobField("");
    setAgeRange("");
    setFilteredData(tab === "prepaid" ? prepaidData : postpaidData);
  };

  useEffect(() => {
    console.log("Prepaid data count:", prepaidData.length);
    console.log("Postpaid data count:", postpaidData.length);
  }, [prepaidData, postpaidData]);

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

  return (
    <div className=" max-w-4xl mx-auto p-4 text-white rounded-lg shadow-lg">
      {/* Title and Package Type Tabs */}
      <div className="flex flex-col text-[#FFFFFFFF] md:flex-row justify-between items-center mb-6">
        <h1 className="text-3xl font-black mb-4 md:mb-0 font-poppins">
          {activeTab === "prepaid" ? "PREPAID" : "POSTPAID"} PACKAGES
        </h1>
        <div className="flex gap-4">
          <button
            onClick={() => handleTabChange("prepaid")}
            className={`px-4 font-bold py-2 rounded-lg transition ${
              activeTab === "prepaid"
                ? "bg-[#4fb846] text-white shadow-lg"
                : "bg-gray-700 text-gray-300"
            } `}
          >
            Prepaid
          </button>
          <button
            onClick={() => handleTabChange("postpaid")}
            className={`px-4 py-2 font-bold rounded-lg transition ${
              activeTab === "postpaid"
                ? "bg-[#4fb846] text-white shadow-lg"
                : "bg-gray-700 text-gray-300"
            } `}
          >
            Postpaid
          </button>
        </div>
      </div>

      {/* Platforms */}
      <div className=" rounded-lg shadow-sm p-6 space-y-4 mb-3 border-2 border-[#008BFCFF]">
        <h3 className=" font-bold text-2xl text-[#FFFFFFFF]">
          What are your preferred platforms?
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {platforms[activeTab].map((platform) => (
            <div key={platform} className="relative flex items-center group">
              <input
                type="checkbox"
                id={platform}
                checked={selectedPlatforms.includes(platform)}
                onChange={(e) => {
                  setSelectedPlatforms((prev) =>
                    e.target.checked
                      ? [...prev, platform]
                      : prev.filter((p) => p !== platform)
                  );
                }}
                className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded 
                        checked:bg-blue-500 checked:border-blue-500
                        hover:border-blue-500 transition-colors cursor-pointer"
              />
              <svg
                className="absolute left-0 w-5 h-5 pointer-events-none opacity-0 
                         peer-checked:opacity-100 text-white transition-opacity"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path
                  d="M5 13l4 4L19 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <label
                htmlFor={platform}
                className="ml-3 text-sm text-[#FFFFFFFF] font-medium  cursor-pointer
                         hover:text-blue-600 transition-colors"
              >
                {platform}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className=" rounded-lg shadow-sm p-6 space-y-4 mb-3 border-2 border-[#008BFCFF]">
        {/* Budget and Package Types in the same row */}
        <div className="flex flex-col md:flex-row space-x-4 mb-4">
          {/* Maximum Budget */}
          <div className="flex-1 mb-4 md:mb-0">
            <h3 className="text-[#FFFFFFFF]  font-bold mb-2">
              Maximum Budget (Rs.)
            </h3>

            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full p-2 bg-[#0A2342] border border-[#1A3A6C] rounded-lg"
            >
              <option value="val1">Select maximum budget</option>
              <option value="val2">Less than Rs. 100</option>
              <option value="val3">Between Rs.100 and Rs.500</option>
              <option value="val4">Between Rs.500 and Rs.1000</option>
              <option value="val5">Between Rs.1000 and Rs.3000</option>
              <option value="val6">Over Rs.3000</option>
            </select>
          </div>

          {/* Package Types */}
          <div className="rounded-lg shadow-sm p-6 space-y-4 mb-3 border-2 border-[#008BFCFF]">
            <h3 className="font-bold text-2xl text-[#FFFFFFFF]">
              What type of packages do you prefer?
            </h3>
            <div className="flex flex-wrap gap-4">
              {/* Voice Checkbox */}
              <div className="relative flex items-center group">
                <input
                  type="checkbox"
                  id="voice"
                  checked={packageTypes.includes("Voice")}
                  onChange={(e) => {
                    setPackageTypes((prev) =>
                      e.target.checked
                        ? [...prev, "Voice"]
                        : prev.filter((t) => t !== "Voice")
                    );
                  }}
                  className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded 
                    checked:bg-blue-500 checked:border-blue-500
                    hover:border-blue-500 transition-colors cursor-pointer"
                />
                <svg
                  className="absolute left-0 w-5 h-5 pointer-events-none opacity-0 
                 peer-checked:opacity-100 text-white transition-opacity"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <label
                  htmlFor="voice"
                  className="ml-3 text-sm text-[#FFFFFFFF] font-medium cursor-pointer
                 hover:text-blue-600 transition-colors"
                >
                  Voice
                </label>
              </div>

              {/* SMS Checkbox */}
              <div className="relative flex items-center group">
                <input
                  type="checkbox"
                  id="sms"
                  checked={packageTypes.includes("SMS")}
                  onChange={(e) => {
                    setPackageTypes((prev) =>
                      e.target.checked
                        ? [...prev, "SMS"]
                        : prev.filter((t) => t !== "SMS")
                    );
                  }}
                  className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded 
                    checked:bg-blue-500 checked:border-blue-500
                    hover:border-blue-500 transition-colors cursor-pointer"
                />
                <svg
                  className="absolute left-0 w-5 h-5 pointer-events-none opacity-0 
                 peer-checked:opacity-100 text-white transition-opacity"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <label
                  htmlFor="sms"
                  className="ml-3 text-sm text-[#FFFFFFFF] font-medium cursor-pointer
                 hover:text-blue-600 transition-colors"
                >
                  SMS
                </label>
              </div>

              {/* Data Only Checkbox */}
              {activeTab === "postpaid" && (
                <div className="relative flex items-center group">
                  <input
                    type="checkbox"
                    id="data-only"
                    checked={packageTypes.includes("Data Only")}
                    onChange={(e) => {
                      setPackageTypes((prev) =>
                        e.target.checked
                          ? [...prev, "Data Only"]
                          : prev.filter((t) => t !== "Data Only")
                      );
                    }}
                    className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded 
                    checked:bg-blue-500 checked:border-blue-500
                    hover:border-blue-500 transition-colors cursor-pointer"
                  />
                  <svg
                    className="absolute left-0 w-5 h-5 pointer-events-none opacity-0 
                 peer-checked:opacity-100 text-white transition-opacity"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <path
                      d="M5 13l4 4L19 7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <label
                    htmlFor="data-only"
                    className="ml-3 text-sm text-[#FFFFFFFF] font-medium cursor-pointer
                 hover:text-blue-600 transition-colors"
                  >
                    Data Only
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row space-x-4 mb-4">
          {/* Job Field */}
          <div className="flex-1 mb-4 md:mb-0">
            <h3 className="text-[#FFFFFFFF] font-bold mb-2">
              What is your job field?
            </h3>
            <select
              value={jobField}
              onChange={(e) => setJobField(e.target.value)}
              className="w-full p-2 bg-[#0A2342] border border-[#1A3A6C] rounded-lg"
            >
              <option value="">Select Job Field</option>
              <option value="Agriculture and Fisheries">
                Agriculture and Fisheries
              </option>
              <option value="Education and Training">
                Education and Training
              </option>
              <option value="Healthcare">Healthcare</option>
              <option value="IT and Telecommunications">
                IT and Telecommunications
              </option>
              <option value="Construction and Engineering">
                Construction and Engineering
              </option>
              <option value="Transport and Logistics">
                Transport and Logistics
              </option>
              <option value="Finance">Finance</option>
              <option value="Manufacturing and Industries">
                Manufacturing and Industries
              </option>
              <option value="Media and Entertainment">
                Media and Entertainment
              </option>
              <option value="Service">Service</option>
              <option value="Business">Business</option>
              <option value="Tourism">Tourism</option>
            </select>
          </div>

          {/* Age Range */}
          <div className="flex-1 mb-4 md:mb-0">
            <h3 className="text-[#FFFFFFFF] font-bold mb-2">
              What is your age range?
            </h3>
            <select
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
              className="w-full p-2 bg-[#0A2342] border border-[#1A3A6C] rounded-lg"
            >
              <option value="">Select Age Range</option>
              <option value="10 - 19">10 - 19</option>
              <option value="20 - 29">20 - 29</option>
              <option value="30 - 49">30 - 49</option>
              <option value="50 - 60">50 - 60</option>
              <option value="60+">Above 60</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={applyFilters}
        className="mt-6 w-full py-3 bg-[#005CB2FF] text-white rounded-lg shadow-lg hover:shadow-xl transition-all mb-4 duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center "
      >
        <span className="font-semibold text-lg">Find My Package</span>
        <svg
          className="w-5 h-5 ml-2 animate-bounce"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12h3m0 0h-3m3 0l-3 3m3-3l3-3m-3 3H6m0 0h3m-3 0l-3 3m3-3l3-3"
          />
        </svg>
      </button>

      <ReactModal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        style={{
          content: {
            top: "50%",
            left: "50%",
            right: "auto",
            bottom: "auto",
            marginRight: "-50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "#000F3EFF",
            color: "white",
            border: "2px solid #001950FF",
            borderRadius: "10px",
            padding: "20px",
            width: "90%", // Responsive width
            maxWidth: "1200px", // Maximum width
            maxHeight: "90vh", // Maximum height
            overflowY: "auto" // Enable vertical scrolling
          },
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.75)"
          }
        }}
        contentLabel="Filtered Packages"
      >
        {/* Close Button at the Top */}
        <div className="flex justify-between items-center mb-4">
          {activeTab === "prepaid" && (
            <h2 className="text-2xl font-bold">PREPAID PACKAGES</h2>
          )}
          {activeTab === "postpaid" && (
            <h2 className="text-2xl font-bold">POSTPAID PACKAGES</h2>
          )}
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-400 hover:text-white text-2xl font-bold"
          >
            &times;
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredData.length > 0 ? (
            filteredData.map((item, index) => (
              <div
                key={index}
                className="rounded-2xl shadow-lg hover:shadow-2xl transition-transform transform hover:scale-101 border-4 border-[#0047df] p-6"
              >
                <p className="bg-[#000F3EFF] p-3 flex rounded-xl flex-col items-center justify-center gap-6 text-3xl text-white font-bold mb-6 text-center">
                  <span className="font-bold">{item["Package Name"]}</span>
                </p>

                <p className="flex flex-row items-center gap-6 flex-wrap justify-center text-2xl text-white font-bold mb-4">
                  Rs.<span className="font-bold">{item["Price (Rs:)"]}</span> |
                  <span>{item["Validity days"]} </span>
                </p>

                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">Voice</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["Voice"]}
                  </span>
                </div>
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">SMS</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["SMS"] || "None"}
                  </span>
                </div>
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">Any Time Data</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["Anytime Data"] || "None"}
                  </span>
                </div>
                {activeTab === "postpaid" && (
                  <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                    <p className="text-xl text-gray-200">Anytime 4G Data</p>
                    <span className="font-semibold text-2xl text-gray-200">
                      {item["Anytime 4G only"] || "None"}
                    </span>
                  </div>
                )}
                {activeTab === "prepaid" && (
                  <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                    <p className="text-xl text-gray-200">Package Data</p>
                    <span className="font-semibold text-2xl text-gray-200">
                      {item["Package Data"] || "None"}
                    </span>
                  </div>
                )}
                {activeTab === "postpaid" && (
                  <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                    <p className="text-xl text-gray-200">Total Data Bundle</p>
                    <span className="font-semibold text-2xl text-gray-200">
                      {item["Total Data Bundle"] || "None"}
                    </span>
                  </div>
                )}
                <div className="border-2 border-[#00df64] rounded-xl p-3 mb-3 shadow-lg">
                  <p className="text-xl ">
                    Preferred Platforms :{"  "}
                    <span className="font-semibold">
                      {platforms[activeTab]
                        .filter(
                          (platform) => item[platform]?.toLowerCase() === "yes"
                        )
                        .join(", ") || "None"}
                    </span>
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 px-6 py-6 text-center text-gray-500 bg-[#1A2238] rounded-xl">
              No packages found
            </div>
          )}
        </div>

        {/* Close Button at the Bottom */}
        <button
          onClick={() => setIsModalOpen(false)}
          className="mt-6 w-full py-3 bg-[#005CB2FF] text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center"
        >
          <span className="font-semibold text-lg">Close</span>
        </button>
      </ReactModal>

      {/* Debug information */}
      <div className="mt-4 text-sm text-gray-400">
        Showing {filteredData.length} {activeTab} packages
      </div>

      <div>
        {/* Back Button */}
        <Link to="/">
          <div className="flex flex-col items-center mt-4">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold   shadow-md underline"
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default PackageFinder;
