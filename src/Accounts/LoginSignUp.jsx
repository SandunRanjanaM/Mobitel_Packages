import React from "react";
import { Link } from "react-router-dom";
import back from "./../images/back.png";
import login from "./accounts.png";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CircleArrowRight } from "lucide-react";
const LoginSignUp = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("loggedInUser")) {
      navigate("/home");
    }
  }, [navigate]);

  return (
    <div className="flex flex-col justify-center  text-white ">
      {/* Card Container */}
      <div className="w-full max-w-md p-6  rounded-lg shadow-lg sm:p-12">
        {/* Title */}
        <h2 className=" text-2xl font-bold text-center mb-6 sm:text-2xl md:text-3xl">
          Welcome
        </h2>

        {/* Buttons */}
        <div className="flex flex-col gap-4 sm:gap-6">
          {/* Login Button */}
          <Link
            to="/login"
            className=" flex items-center justify-center w-60 sm:w-60 md:w-56 lg:w-64 xl:w-100 py-4 text-sm font-bold text-white bg-[#2161AD] rounded-2xl shadow-md sm:text-base md:text-lg hover:bg-gradient-to-r from-[#00499DFF]  to-[#0F55A7] transition-transform transform hover:scale-102 gap-4"
          >
            <CircleArrowRight alt="Log In" className="w-8 h-8 " /> Log In
          </Link>

          {/* Sign Up Button */}
          <Link
            to="/signup"
            className="gap-4 flex items-center justify-center w-60 sm:w-60 md:w-56 lg:w-64 xl:w-100 py-4 text-sm font-bold text-white bg-green-600 rounded-2xl shadow-md sm:text-base md:text-lg hover:bg-gradient-to-r from-[#09AB00FF]  to-[#4DB848] transition-transform transform hover:scale-102 gap-4 mb-15"
          >
            <CircleArrowRight alt="Sign Up" className="w-8 h-8 " /> Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginSignUp;
