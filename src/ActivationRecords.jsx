import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import config from "./config.js";
import back from "./images/back.png";

const ActivationRecords = () => {
  const [formData, setFormData] = useState({
    Name: "",
    Phone: "",
    PlanType: "",
    Package: "", // Package Group
    PackageName: "", // Actual Package Name
    Price: "" // Price (Rs:) auto-filled
  });
  const [packageGroups, setPackageGroups] = useState([]); // For package group dropdown
  const [packagesData, setPackagesData] = useState([]); // Full CSV data for packages
  const [packageNamesOptions, setPackageNamesOptions] = useState([]); // Filtered packages for selected group
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // On mount, get the logged-in user and fetch their profile data
  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      // Fetch profile data from the remote CSV
      fetchProfileData(user);
    }
  }, []);

  const fetchProfileData = async (user) => {
    try {
      const response = await axios.get(config.profileCheckUrl);
      if (response.data) {
        const parsedData = parseCSVProfile(response.data);
        const profile = parsedData.find((p) => p.Username === user.Username);
        if (profile) {
          setFormData((prevData) => ({
            ...prevData,
            Name: profile["Name"], // Update Name with the profile name
            ProfileID: profile["ProfileID"] // Update ProfileID with the profile ID
          }));
        }
      }
    } catch (err) {
      console.error("Error fetching profile data:", err);
    }
  };

  // Robust CSV parser (for the profile data)
  const parseCSVProfile = (csvText) => {
    if (!csvText) return [];
    const rows = csvText.split(/\r?\n/);
    if (rows.length < 2) return [];
    const headers = rows[0].split(",");
    const data = [];
    for (let i = 1; i < rows.length; i++) {
      // Use a regex to correctly split rows that might contain commas inside quoted strings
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

  // Remove the success message after 2 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // When PlanType changes, fetch the corresponding packages data
  useEffect(() => {
    if (formData.PlanType) {
      fetchPackages(formData.PlanType);
    }
  }, [formData.PlanType]);

  // Simple CSV parser for package data (assumes no complex quoting issues)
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

  const fetchPackages = async (planType) => {
    setLoading(true);
    setError(null);
    const url = planType === "Prepaid" ? config.prepaidUrl : config.postpaidUrl;
    try {
      const response = await axios.get(url);
      const parsedData = parseCSV(response.data);
      setPackagesData(parsedData); // Save full CSV data for further filtering
      // Extract unique package groups for the first dropdown
      const groups = [
        ...new Set(parsedData.map((item) => item["Package Group"]))
      ];
      setPackageGroups(groups);
    } catch (error) {
      console.error("Error fetching packages:", error);
      setError("Error loading packages");
    } finally {
      setLoading(false);
    }
  };

  // When Package (Package Group) changes, update Package Name options
  useEffect(() => {
    if (formData.Package && packagesData.length > 0) {
      const filteredPackages = packagesData.filter(
        (item) => item["Package Group"] === formData.Package
      );
      setPackageNamesOptions(filteredPackages);
    } else {
      setPackageNamesOptions([]);
    }
    // Reset PackageName and Price when the package group changes
    setFormData((prev) => ({ ...prev, PackageName: "", Price: "" }));
  }, [formData.Package, packagesData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // If the PackageName dropdown is changed, auto-fill the Price (Rs:) from CSV data
    if (name === "PackageName") {
      const selectedPackage = packageNamesOptions.find(
        (pkg) => pkg["Package Name"] === value
      );
      const price = selectedPackage ? selectedPackage["Price (Rs:)"] : "";
      setFormData((prev) => ({
        ...prev,
        PackageName: value,
        Price: price
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        // If PlanType changes, reset Package (group), PackageName, and Price
        ...(name === "PlanType"
          ? { Package: "", PackageName: "", Price: "" }
          : {})
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.Name ||
      !formData.Phone ||
      !formData.PlanType ||
      !formData.Package ||
      !formData.PackageName
    ) {
      alert("Please fill all fields.");
      return;
    }
    setIsSubmitting(true);

    // Include ProfileID and Price in the submission
    const dataToSubmit = {
      Name: formData.Name,
      Phone: formData.Phone,
      PlanType: formData.PlanType,
      Package: formData.Package,
      PackageName: formData.PackageName,
      ProfileID: formData.ProfileID, // Add ProfileID here
      Price: formData.Price // Add Price here
    };

    try {
      await fetch(
        "https://script.google.com/macros/s/AKfycbyyGj-GWwccy012_wiHTUSKqY1sZuMBs6Xd_3hWPR44CedZ2dkIR2wnEfcLQQaMIW6p/exec",
        {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dataToSubmit) // Submit the full data
        }
      );
      setSuccessMessage("✅ Your details have been submitted successfully!");
      // Reset only the input fields (keeping Name intact)
      setFormData((prev) => ({
        ...prev,
        Phone: "",
        PlanType: "",
        Package: "",
        PackageName: "",
        Price: ""
      }));
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error submitting data. Please try again.");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col items-center justify-center text-white mt-8 px-4">
      <h1 className="text-3xl font-bold mb-8 text-center">
        SIM Activation Records
      </h1>

      {/* Success and Error Messages */}
      {successMessage && (
        <div className="bg-blue-700 text-white p-4 mb-4 rounded-lg">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="bg-red-500 text-white p-4 mb-4 rounded-lg">{error}</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-white p-8 rounded-2xl w-full max-w-md"
      >
        <div className="space-y-6">
          {/* Dealer ID (readOnly) */}
          <div>
            <label className="block mb-2 font-bold">Dealer ID:</label>
            <input
              type="text"
              name="ProfileID"
              value={formData.ProfileID || ""}
              onChange={handleChange}
              readOnly
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
          {/* Dealer Name (readOnly) */}
          <div>
            <label className="block mb-2 font-bold">Dealer Name:</label>
            <input
              type="text"
              name="Name"
              value={formData.Name}
              onChange={handleChange}
              readOnly
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>

          {/* Plan Type */}
          <div>
            <label className="block mb-2 font-bold">Plan Type:</label>
            <select
              name="PlanType"
              value={formData.PlanType}
              onChange={handleChange}
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all"
            >
              <option value="" disabled>
                Select
              </option>
              <option value="Prepaid">Prepaid</option>
              <option value="Postpaid">Postpaid</option>
            </select>
          </div>

          {/* Activated Phone Number */}
          <div>
            <label className="block mb-2 font-bold">
              Activated Phone Number:
            </label>
            <input
              type="tel"
              name="Phone"
              value={formData.Phone}
              onChange={handleChange}
              placeholder="Enter new phone number"
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>

          {/* Package Group (formerly Activated Package) */}
          <div>
            <label className="block mb-2 font-bold">Package Group:</label>
            <select
              name="Package"
              value={formData.Package}
              onChange={handleChange}
              disabled={!formData.PlanType || loading}
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all"
            >
              <option value="" disabled>
                {loading ? "Loading groups..." : "Select Package Group"}
              </option>
              {packageGroups.map((group, index) => (
                <option key={index} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          {/* Package Name (dependent on Package Group) */}
          <div>
            <label className="block mb-2 font-bold">Package Name:</label>
            <select
              name="PackageName"
              value={formData.PackageName}
              onChange={handleChange}
              disabled={!formData.Package || loading}
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all"
            >
              <option value="" disabled>
                {loading ? "Loading packages..." : "Select Package Name"}
              </option>
              {packageNamesOptions.map((pkg, index) => (
                <option key={index} value={pkg["Package Name"]}>
                  {pkg["Package Name"]}
                </option>
              ))}
            </select>
          </div>

          {/* Auto-filled Price (Rs:) */}
          <div>
            <label className="block mb-2 font-bold">Price (Rs:):</label>
            <input
              type="text"
              name="Price"
              value={formData.Price}
              readOnly
              className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0066FFFF] focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-8 bg-blue-700 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 font-semibold"
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      </form>

      {/* Back Button */}
      <div>
        <Link to="/home">
          <div className="flex flex-col items-center mt-4 mb-12">
            <img
              src={back}
              alt="Back"
              className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold shadow-md "
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ActivationRecords;
