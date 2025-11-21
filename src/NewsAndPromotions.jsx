import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import config from "./config.js";
import back from "./images/back.png";
import "./Components/loader.css";
const NewsAndPromotions = () => {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNewsData();
  }, []);

  const fetchNewsData = async () => {
    try {
      const response = await axios.get(config.newsUrl);
      const parsedData = parseCSV(response.data);
      setNewsData(parsedData);
      setLoading(false);
    } catch (err) {
      setError("Error fetching news data");
      setLoading(false);
      console.error("Error fetching news data:", err);
    }
  };

  const parseCSV = (csvText) => {
    const rows = csvText.split(/\r?\n/);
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
    <div className="min-h-screen  p-6 text-white">
      {/* Header Section */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <h1 className="text-3xl font-bold text-white bg-clip-text ">
          News & Promotions
        </h1>
      </div>

      {/* News List */}
      <div className="grid gap-6 max-w-4xl mx-auto">
        {newsData.map((news, index) => (
          <div
            key={index}
            className=" p-6 rounded-xl shadow-lg border border-[#1E90FF] hover:border-[#00FF7F] transition-all transform hover:scale-102"
          >
            <h2 className="text-2xl font-bold  bg-clip-text ">
              {news["News Title"]}
            </h2>
            <p className="mt-3 text-gray-200">{news["Description"]}</p>
            <div className="mt-4 flex justify-between items-center">
              <span className="text-sm text-gray-400">{news["Date"]}</span>
              <Link
                to={news["Link"]}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2  text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all"
              >
                Read More →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Back Button */}
      <Link to="/home">
        <div className="flex flex-col items-center mt-4">
          <img
            src={back}
            alt="Back"
            className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold   shadow-md underline"
          />
        </div>
      </Link>
    </div>
  );
};

export default NewsAndPromotions;
