import React, { useEffect, useState } from "react";
import axios from "axios";
import back from "./images/back.png";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  TrendingUp,
  Users,
  PhoneCall,
  Wallet,
  FileSliders,
  ChartNetwork,
  Calendar,
  FileText,
  Phone,
  Package
} from "lucide-react";

function Dashboard() {
  const [allUserRecords, setAllUserRecords] = useState([]);
  const [simCount, setSimCount] = useState(0);
  const [prepaidSimCount, setPrepaidSimCount] = useState(0);
  const [postpaidSimCount, setPostpaidSimCount] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [error, setError] = useState(null);
  const [prepaidPackages, setPrepaidPackages] = useState([]);
  const [postpaidPackages, setPostpaidPackages] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [visibleRecords, setVisibleRecords] = useState(5);
  const [showAllRecords, setShowAllRecords] = useState(false);
  // "All" means no filtering.
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

  if (!loggedInUser) {
    return <div>Loading...</div>;
  }

  // Fetch records once when component mounts.
  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await axios.get(
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1U--nFdyycaRSCbEjMzQnL5yvuM9veVtjJfGqGShnOMhb7TiwIaQA0u_kqDD5AC6ZKZDfawFYtMyy/pub?gid=711856202&single=true&output=csv"
      );

      if (response.data) {
        const parsedRecords = parseCSV(response.data);
        const userRecords = parsedRecords.filter(
          (record) => record.ProfileID === loggedInUser.ProfileID
        );
        // Save the full set of records.
        setAllUserRecords(userRecords);
      } else {
        setError("No records data received from the server");
      }
    } catch (err) {
      console.error("Error fetching records data:", err);
      setError("Error fetching records data");
    }
  };

  // Whenever the selectedMonth, selectedYear, or full records change,
  // apply the filtering logic.
  useEffect(() => {
    let filteredRecords;
    if (selectedMonth === "All" && selectedYear === "All") {
      filteredRecords = allUserRecords;
    } else if (selectedMonth !== "All" && selectedYear === "All") {
      // Only filter by month.
      filteredRecords = allUserRecords.filter((record) => {
        const recordMonth = new Date(record.Timestamp).toLocaleString(
          "default",
          {
            month: "long"
          }
        );
        return recordMonth === selectedMonth;
      });
    } else if (selectedMonth === "All" && selectedYear !== "All") {
      // Only filter by year.
      filteredRecords = allUserRecords.filter((record) => {
        const recordYear = new Date(record.Timestamp).getFullYear();
        return recordYear === parseInt(selectedYear, 10);
      });
    } else {
      // Filter by both month and year.
      filteredRecords = allUserRecords.filter((record) => {
        const recordDate = new Date(record.Timestamp);
        const recordMonth = recordDate.toLocaleString("default", {
          month: "long"
        });
        const recordYear = recordDate.getFullYear();
        return (
          recordMonth === selectedMonth &&
          recordYear === parseInt(selectedYear, 10)
        );
      });
    }

    // Update stats and chart data from the filtered records.
    setSimCount(filteredRecords.length);
    setPrepaidSimCount(
      filteredRecords.filter((record) => record.PlanType === "Prepaid").length
    );
    setPostpaidSimCount(
      filteredRecords.filter((record) => record.PlanType === "Postpaid").length
    );
    setTotalIncome(
      filteredRecords.reduce(
        (sum, record) => sum + parseFloat(record["Price (Rs:)"] || 0),
        0
      )
    );
    setPrepaidPackages(getTopPackages(filteredRecords, "Prepaid"));
    setPostpaidPackages(getTopPackages(filteredRecords, "Postpaid"));

    const recentData = filteredRecords.map((record) => ({
      Timestamp: record.Timestamp,
      Phone: record.Phone,
      PlanType: record.PlanType,
      PackageName: record["Package Name"]
    }));
    setRecentRecords(recentData);
  }, [selectedMonth, selectedYear, allUserRecords]);

  const parseCSV = (csvText) => {
    if (!csvText) return [];
    const rows = csvText.split(/\r?\n/);
    if (rows.length < 2) return [];
    const headers = rows[0].split(",");
    return rows.slice(1).map((row) => {
      const rowData = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      return Object.fromEntries(
        headers.map((header, index) => [
          header.trim(),
          rowData[index]?.trim().replace(/^"(.*)"$/, "$1")
        ])
      );
    });
  };

  const renderPrepaidTick = (props) =>
    renderMultiLineTick({ ...props, fill: "#93c5fd" });
  const renderPostpaidTick = (props) =>
    renderMultiLineTick({ ...props, fill: "#a5b4fc" });

  const renderMultiLineTick = (props) => {
    const { x, y, payload } = props;
    const text = payload.value;
    const maxLength = 12;
    let line1 = text;
    let line2 = "";
    let line3 = "";

    if (text.length > maxLength * 2) {
      line1 = text.substring(0, maxLength);
      line2 = text.substring(maxLength, maxLength * 2);
      line3 = text.substring(maxLength * 2);
    } else if (text.length > maxLength) {
      line1 = text.substring(0, maxLength);
      line2 = text.substring(maxLength);
    }

    return (
      <text
        x={x}
        y={y + 10}
        textAnchor="middle"
        fill={props.fill || "#93c5fd"}
        style={{ fontSize: 12 }}
      >
        <tspan x={x} dy="0">
          {line1}
        </tspan>
        {line2 && (
          <tspan x={x} dy="15">
            {line2}
          </tspan>
        )}
        {line3 && (
          <tspan x={x} dy="15">
            {line3}
          </tspan>
        )}
      </text>
    );
  };

  const getTopPackages = (records, planType) => {
    const packageCount = {};
    records
      .filter((record) => record.PlanType === planType)
      .forEach((record) => {
        const packageName = record["Package Name"];
        if (packageName) {
          packageCount[packageName] = (packageCount[packageName] || 0) + 1;
        }
      });

    return Object.entries(packageCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));
  };

  const toggleRecords = () => {
    setShowAllRecords(!showAllRecords);
    setVisibleRecords(showAllRecords ? 5 : recentRecords.length);
  };

  // Compute unique months and years always from the full set of fetched records
  const uniqueMonths = [
    "All",
    ...Array.from(
      new Set(
        allUserRecords.map((record) =>
          new Date(record.Timestamp).toLocaleString("default", {
            month: "long"
          })
        )
      )
    )
  ];

  const uniqueYears = [
    "All",
    ...Array.from(
      new Set(
        allUserRecords.map((record) => new Date(record.Timestamp).getFullYear())
      )
    )
  ];

  return (
    <div className="min-h-screen w-full p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center rounded-xl p-6">
          <div className="flex flex-row items-center justify-center">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-blue-200">
              {loggedInUser.Name}
            </h1>
          </div>
        </div>

        {/* Dropdowns for Month and Year */}
        <div className="flex justify-end gap-4 items-center">
          {/* Month Dropdown */}
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">Select Month</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-white p-2 px-4 py-2 bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-lg focus:outline-none focus:ring-2 focus:bg-[#05003CFF] focus:ring-blue-500 border border-blue-700/20"
            >
              {uniqueMonths.map((month, index) => (
                <option key={index} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          {/* Year Dropdown */}
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">Select Year</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-white p-2 px-4 py-2 bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-lg focus:outline-none focus:ring-2 focus:bg-[#05003CFF] focus:ring-blue-500 border border-blue-700/20"
            >
              {uniqueYears.map((year, index) => (
                <option key={index} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total SIMs */}
          <div className="bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-xl p-6 border border-blue-700/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium">Total SIMs</p>
                <p className="text-3xl font-bold text-white mt-2">{simCount}</p>
              </div>
              <Users className="w-10 h-10 text-blue-300 hover:text-blue-400 transition-colors duration-300" />
            </div>
          </div>

          {/* Prepaid SIMs */}
          <div className="bg-gradient-to-br from-gray-900/50 to-indigo-900/50 rounded-xl p-6 border border-indigo-700/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-200 text-sm font-medium">
                  Prepaid SIMs
                </p>
                <p className="text-3xl font-bold text-white mt-2">
                  {prepaidSimCount}
                </p>
              </div>
              <PhoneCall className="w-10 h-10 text-indigo-300 hover:text-indigo-400 transition-colors duration-300" />
            </div>
          </div>

          {/* Postpaid SIMs */}
          <div className="bg-gradient-to-br from-gray-900/50 to-violet-900/50 rounded-xl p-6 border border-violet-700/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-300 text-sm font-medium">
                  Postpaid SIMs
                </p>
                <p className="text-3xl font-bold text-white mt-2">
                  {postpaidSimCount}
                </p>
              </div>
              <PhoneCall className="w-10 h-10 text-violet-300 hover:text-violet-400 transition-colors duration-300" />
            </div>
          </div>

          {/* Total Income */}
          <div className="bg-gradient-to-br from-gray-900/50 to-green-900/50 rounded-xl p-6 border border-green-700/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-500 text-sm font-medium">
                  Total Income
                </p>
                <p className="text-xl font-bold text-white mt-2">
                  Rs. {totalIncome.toFixed(2)}
                </p>
              </div>
              <Wallet className="w-10 h-10 text-green-500 hover:text-green-600 transition-colors duration-300" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Prepaid Chart */}
          <div className="bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-xl p-4 border border-blue-700/20 backdrop-blur-sm hover:scale-102 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <h3 className="text-lg flex flex-row gap-2 items-center font-semibold text-indigo-200 mb-4">
              <ChartNetwork className="w-5 h-5 text-indigo-300 hover:text-indigo-400 transition-colors duration-300" />
              Top Prepaid Packages
            </h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={prepaidPackages}
                  margin={{ top: 30, bottom: 20 }}
                  barGap={8}
                  barCategoryGap={10}
                >
                  <XAxis
                    dataKey="name"
                    tick={renderPrepaidTick}
                    axisLine={{ stroke: "#93c5fd", strokeWidth: 0.5 }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    tick={{ fill: "#93c5fd", fontSize: 12 }}
                    axisLine={{ stroke: "#93c5fd", strokeWidth: 0.5 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(17, 24, 39, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)",
                      color: "#fff",
                      fontSize: "12px"
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#prepaidGradient)"
                    radius={[4, 4, 0, 0]}
                    animationDuration={1000}
                    onMouseEnter={(e) => {
                      e.target.setAttribute("fill", "#58F4FF");
                    }}
                    onMouseLeave={(e) => {
                      e.target.setAttribute("fill", "url(#prepaidGradient)");
                    }}
                  />
                  <defs>
                    <linearGradient
                      id="prepaidGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#009DFFFF" stopOpacity={1} />
                      <stop
                        offset="100%"
                        stopColor="#00377A"
                        stopOpacity={0.8}
                      />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Postpaid Chart */}
          <div className=" bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-xl p-4 border border-blue-700/20 backdrop-blur-sm hover:scale-102 transition-transform duration-300 shadow-lg hover:shadow-2xl">
            <h3 className="text-lg flex flex-row gap-2 items-center font-semibold text-indigo-200 mb-4">
              <ChartNetwork className="w-5 h-5 text-indigo-300 hover:text-indigo-400 transition-colors duration-300" />
              Top Postpaid Packages
            </h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={postpaidPackages}
                  margin={{ top: 30, bottom: 20 }}
                  barGap={8}
                  barCategoryGap={10}
                >
                  <XAxis
                    dataKey="name"
                    tick={renderPostpaidTick}
                    axisLine={{ stroke: "#a5b4fc", strokeWidth: 0.5 }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    tick={{ fill: "#a5b4fc", fontSize: 12 }}
                    axisLine={{ stroke: "#a5b4fc", strokeWidth: 0.5 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(17, 24, 39, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)",
                      color: "#fff",
                      fontSize: "12px"
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#postpaidGradient)"
                    radius={[4, 4, 0, 0]}
                    animationDuration={1000}
                    onMouseEnter={(e) => {
                      e.target.setAttribute("fill", "#58F4FF");
                    }}
                    onMouseLeave={(e) => {
                      e.target.setAttribute("fill", "url(#postpaidGradient)");
                    }}
                  />
                  <defs>
                    <linearGradient
                      id="postpaidGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#009DFFFF" stopOpacity={1} />
                      <stop
                        offset="100%"
                        stopColor="#00377A"
                        stopOpacity={0.8}
                      />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Records Table */}
        <div className="bg-gradient-to-br from-gray-900/50 to-blue-900/50 rounded-xl p-4 border border-blue-700/20 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg flex flex-row gap-2 items-center font-semibold text-indigo-200 mb-4">
              <FileSliders className="w-5 h-5 text-indigo-300 hover:text-indigo-400 transition-colors duration-300" />
              Recent Records
            </h3>
          </div>
          <div
            className="overflow-x-auto"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#4b5563 #1f2937"
            }}
          >
            <style>
              {`
                .custom-scrollbar::-webkit-scrollbar {
                  height: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                  background: #1f2937;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                  background: #4b5563;
                  border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                  background: #6b7280;
                }
              `}
            </style>
            <table className="w-full custom-scrollbar">
              <thead>
                <tr className="border-b border-blue-700/20 bg-gray-900/50">
                  <th className="p-2 sm:p-4 text-blue-300 font-medium text-left break-words whitespace-normal w-1/4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-blue-300" />
                      <span>Timestamp</span>
                    </div>
                  </th>
                  <th className="p-2 sm:p-4 text-blue-300 font-medium text-left break-words whitespace-normal w-1/4">
                    <div className="flex flex-row items-center gap-1">
                      <FileText className="w-4 h-4 text-blue-300" />
                      <span>PlanType</span>
                    </div>
                  </th>
                  <th className="p-2 sm:p-4 text-blue-300 font-medium text-left break-words whitespace-normal w-1/4">
                    <div className="flex items-center gap-1">
                      <Phone className="w-4 h-4 text-blue-300" />
                      <span>Phone</span>
                    </div>
                  </th>
                  <th className="p-2 sm:p-4 text-blue-300 font-medium text-left break-words whitespace-normal w-1/4">
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4 text-blue-300" />
                      <span>Package</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.slice(0, visibleRecords).map((record, index) => (
                  <tr
                    key={index}
                    className="border-b border-blue-700/10 hover:bg-blue-800/20 transition-colors"
                  >
                    <td className="p-4 text-gray-300">{record.Timestamp}</td>
                    <td className="p-4 text-gray-300">{record.PlanType}</td>
                    <td className="p-4 text-gray-300">{record.Phone}</td>
                    <td className="p-4 text-gray-300">{record.PackageName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {recentRecords.length > 5 && (
            <div className="mt-6 text-center">
              <button
                onClick={toggleRecords}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                {showAllRecords ? "Show Less" : "Show More"}
              </button>
            </div>
          )}
        </div>
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">
            {error}
          </div>
        )}
      </div>
      <div>
        {/* Back Button */}
        <Link to="/">
          <div className="flex flex-col items-center mt-4">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white shadow-md underline"
            />
          </div>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
