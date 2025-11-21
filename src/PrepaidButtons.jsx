import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import config from "./config.js";
import back from "./images/back.png";
import "./Components/loader.css";
// Import images
import Image1 from "./images/Prepaid Packages/1.png";
import Image2 from "./images/Prepaid Packages/2.png";
import Image3 from "./images/Prepaid Packages/3.png";
import Image4 from "./images/Prepaid Packages/4.png";
import Image5 from "./images/Prepaid Packages/5.png";
import Image6 from "./images/Prepaid Packages/6.png";
import Image7 from "./images/Prepaid Packages/7.png";
import Image8 from "./images/Prepaid Packages/8.png";
import Image9 from "./images/Prepaid Packages/9.png";
import Image10 from "./images/Prepaid Packages/10.png";
import Image11 from "./images/Prepaid Packages/11.png";
import Image12 from "./images/Prepaid Packages/12.png";
import Image13 from "./images/Prepaid Packages/1.png";

const Prepaid = () => {
  const [packageGroups, setPackageGroups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCSVData();
  }, []);

  const fetchCSVData = () => {
    const prepaidUrl = config.prepaidUrl;
    axios
      .get(prepaidUrl)
      .then((response) => {
        const parsedData = parseCSV(response.data);
        const groupedPackages = groupPackages(parsedData);
        setPackageGroups(groupedPackages);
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
      const rowData = rows[i].split(",");
      if (rowData.length === headers.length) {
        const rowObject = {};
        for (let j = 0; j < headers.length; j++) {
          rowObject[headers[j].trim()] = rowData[j].trim();
        }
        data.push(rowObject);
      }
    }
    return data;
  };

  const groupPackages = (data) => {
    const groups = {};

    data.forEach((item) => {
      const packageGroup = item["Package Group"];
      if (packageGroup) {
        const baseName = packageGroup.split(" ").join(" ");

        if (!groups[baseName]) {
          groups[baseName] = [];
        }
        groups[baseName].push(item);
      }
    });

    return groups;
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

  // Array of images corresponding to package groups
  const images = [
    Image1,
    Image2,
    Image3,
    Image4,
    Image5,
    Image6,
    Image7,
    Image8,
    Image9,
    Image10,
    Image11,
    Image12,
    Image13
  ];
  return (
    <div className="flex flex-col items-center gap-6 min-h-screen p-4">
      <h1
        className="text-[#ffffff] text-2xl font-bold"
        style={{ marginBottom: "10px" }}
      >
        Prepaid Packages
      </h1>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px"
        }}
      >
        {Object.keys(packageGroups).map((groupName, index) => (
          <Link
            key={index}
            to={`/PrepaidDetails/${groupName}`}
            style={{ textDecoration: "none" }}
          >
            <div className="flex items-center gap-4">
              <img
                src={images[index]}
                alt={`Icon for ${groupName}`}
                className="w-14 h-14"
              />
              <button className="w-66 h-14 sm:w-80 sm:h-16 md:w-85 md:h-18 lg:w-100 lg:h-20 bg-[#0E4490FF] text-white text-lg sm:text-xl md:text-2xl lg:text-2xl font-bold border-2 border-green-600 rounded-2xl shadow-md underline">
                {groupName}
              </button>
            </div>
          </Link>
        ))}
      </div>

      <div>
        {/* Back Button */}
        <Link to="/data-plans">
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

export default Prepaid;
