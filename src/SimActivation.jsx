import React, { useState } from "react";
import { Link } from "react-router-dom";
import back from "./images/back.png";

const SimActivation = () => {
  const [isHoveredActivate, setIsHoveredActivate] = useState(false);
  const [isHoveredRecords, setIsHoveredRecords] = useState(false);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1
        style={{
          fontSize: "24px",
          fontWeight: "bold",
          color: "#ffffff",
          marginBottom: "20px"
        }}
      >
        Let's Get You Connected! Activate Your SIM Now
      </h1>

      {/* Activate SIM Button */}
      <button
        style={{
          backgroundColor: isHoveredActivate ? "#002244" : "#007bff",
          color: "#ffffff",
          fontSize: "24px",
          fontWeight: "bold",
          padding: "15px 40px",
          border: "2px solid #00ff00",
          borderRadius: "10px",
          cursor: "pointer",
          transition: "background-color 0.3s, transform 0.2s",
          width: "300px",
          textAlign: "center",
          marginTop: "40px"
        }}
        onMouseEnter={() => setIsHoveredActivate(true)}
        onMouseLeave={() => setIsHoveredActivate(false)}
        onClick={() =>
          window.open(
            "https://mservices.mobitel.lk/SelfSimActivation/",
            "_blank"
          )
        }
      >
        Activate Sim
      </button>

      <br />

      {/* Activation Records Button */}
      <Link
        to="/ActivationRecords"
        style={{
          display: "inline-block",
          backgroundColor: isHoveredRecords ? "#002244" : "#007bff",
          color: "#ffffff",
          fontSize: "24px",
          fontWeight: "bold",
          padding: "15px 40px",
          border: "2px solid #00ff00",
          borderRadius: "10px",
          cursor: "pointer",
          transition: "background-color 0.3s, transform 0.2s",
          width: "300px",
          textAlign: "center",
          marginTop: "50px",
          textDecoration: "none"
        }}
        onMouseEnter={() => setIsHoveredRecords(true)}
        onMouseLeave={() => setIsHoveredRecords(false)}
      >
        Activation Records
      </Link>

      {/* Back Button */}
      <Link to="/home">
        <div className="flex flex-col items-center mt-16">
          <img
            src={back}
            alt="Back"
            className="w-14 h-14 sm:w-14 sm:h-14 md:w-14 md:h-14 lg:w-14 lg:h-14 text-white text-lg sm:text-xl md:text-2xl lg:text-2xl font-bold   shadow-md underline"
          />
        </div>
      </Link>
    </div>
  );
};

export default SimActivation;
