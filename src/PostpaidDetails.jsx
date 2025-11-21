import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import config from "./config.js";
import back from "./images/back.png";
import "./Components/loader.css";

const PostpaidDetails = () => {
  const { groupName } = useParams();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const platforms = {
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
  }, [groupName]);

  const fetchCSVData = () => {
    const postpaidUrl = config.postpaidUrl;
    axios
      .get(postpaidUrl)
      .then((response) => {
        const parsedData = parseCSV(response.data);
        const filteredData = parsedData.filter((item) =>
          item["Package Name"]?.startsWith(groupName)
        );
        setPackages(filteredData);
        setLoading(false);
      })
      .catch((error) => {
        setError("Error fetching CSV data");
        setLoading(false);
        console.error("Error fetching CSV data:", error);
      });
  };

  const parseCSV = (csvText) => {
    const rows = csvText.split(/\r?\n/);
    const headers = rows[0].split(",");
    const data = [];

    for (let i = 1; i < rows.length; i++) {
      const rowData = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Handles commas within quotes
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

  return (
    <div className="max-w-full mx-auto p-10 sm:p-8 md:p-12 lg:p-16 xl:p-20  text-white rounded-lg shadow-lg ">
      <div className="flex flex-row  items-center gap-6 flex-wrap justify-center mb-6">
        <button className="p-7 text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold border-2 border-[#005CDDFF] rounded-2xl shadow-md underline">
          {groupName}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {packages.length > 0 ? (
          packages.map((item, index) => (
            <div
              key={index}
              className="rounded-2xl shadow-lg hover:shadow-2xl transition-transform transform hover:scale-105 border-4 border-[#0047df] "
            >
              <div className="p-6">
                {/* Price */}
                <p className="flex flex-row items-center gap-6 flex-wrap justify-center text-7xl text-white font-bold mb-4">
                  Rs. <span className="font-bold">{item["Price (Rs:)"]}</span>
                </p>

                {/* Name */}
                <p className="flex  items-center  justify-center text-xl text-white font-bold mb-4">
                  {" "}
                  <span className="font-semibold">{item["Package Name"]}</span>
                </p>

                {/* Validity */}
                <p className="flex item-center justify-center text-2xl font-bold text-white mb-4">
                  {" "}
                  <span className="font-semibold">{item["Validity days"]}</span>
                </p>

                {/* Voice */}
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">Voice</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["Voice"]}
                  </span>
                </div>

                {/* SMS */}
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">SMS</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["SMS"] || "None"}
                  </span>
                </div>

                {/* Any Time Data */}
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">Any Time Data</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["Anytime Data"] || "None"}
                  </span>
                </div>
                <div className="border-2 border-[#0047df] rounded-xl p-3 mb-3 shadow-lg flex justify-between items-center">
                  <p className="text-xl text-gray-200">Anytime 4G Data</p>
                  <span className="font-semibold text-2xl text-gray-200">
                    {item["Anytime 4G only"] || "None"}
                  </span>
                </div>

                <div className="border-2 border-[#00df64] rounded-xl p-3  shadow-lg">
                  <p className="text-xl text-gray-200">Supported Platforms</p>
                  <span className="font-semibold text-xl text-gray-200">
                    {platforms.postpaid
                      .filter(
                        (platform) => item[platform]?.toLowerCase() === "yes"
                      )
                      .join(", ") || "None"}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 px-6 py-6 text-center text-gray-500 bg-[#1A2238] rounded-xl">
            No packages found
          </div>
        )}
      </div>

      {/* Debug information */}
      <div className="mt-4 text-sm text-gray-400">
        Showing {packages.length} {groupName} packages
      </div>

      <div>
        {/* Back Button */}
        <Link to="/PostpaidButtons">
          <div className="flex flex-col items-center mt-4">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-2xl font-bold   shadow-md underline"
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default PostpaidDetails;
