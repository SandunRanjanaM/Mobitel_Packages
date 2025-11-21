// Footer.jsx
import { Facebook, Instagram, Youtube } from "lucide-react";
import Logo from "../images/sltlogo.png";
import { FaSquareFacebook } from "react-icons/fa6";
import { AiFillInstagram } from "react-icons/ai";
import { FaYoutube } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="min-h-[50px] p-2 bg-gradient-to-b from-transparent to-[#054330FF] text-white flex flex-col sm:flex-row items-center sm:items-start">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row w-full justify-between">
          {/* First Section */}
          <div className="w-full sm:w-1/4 mb-4 sm:mb-0 flex flex-col items-center justify-center sm:items-start">
            <img
              src={Logo}
              alt="Mobitel Logo"
              className="h-10 sm:h-12 lg:h-16 mb-2"
            />
          </div>

          {/* Social Media Section */}
          <div className="w-full sm:w-1/4 mb-4 sm:mb-0 flex flex-col items-center mt-5">
            <h3 className="text-lg font-bold mb-2 text-white drop-shadow-md">
              Social Media
            </h3>
            <div className="flex space-x-2 mt-3">
              {/* Facebook */}
              <a
                href="https://www.facebook.com/SLTMobitel?_rdc=2&_rdr#"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button
                  className="group relative flex items-center justify-center w-8 h-8 border-2 border-[#1D6332FF] 
                   rounded-full bg-transparent text-gray-300 overflow-hidden transition-all duration-300 
                   transform hover:scale-110 shadow-md hover:shadow-xl"
                >
                  {/* Animated overlay */}
                  <span
                    className="absolute inset-0 bg-[#1D6332FF] transition-transform duration-300 ease-out 
                     transform scale-x-0 group-hover:scale-x-100 origin-left"
                  ></span>
                  {/* Icon */}
                  <span className="relative group-hover:text-white">
                    <FaSquareFacebook className="h-4 w-4" />
                  </span>
                </button>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/sltmobitel_official/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button
                  className="group relative flex items-center justify-center w-8 h-8 border-2 border-[#1D6332FF] 
                   rounded-full bg-transparent text-gray-300 overflow-hidden transition-all duration-300 
                   transform hover:scale-110 shadow-md hover:shadow-xl"
                >
                  <span
                    className="absolute inset-0 bg-[#1D6332FF] transition-transform duration-300 ease-out 
                     transform scale-x-0 group-hover:scale-x-100 origin-left"
                  ></span>
                  <span className="relative group-hover:text-white">
                    <AiFillInstagram className="h-4 w-4" />
                  </span>
                </button>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@SLTMobitel"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button
                  className="group relative flex items-center justify-center w-8 h-8 border-2 border-[#1D6332FF] 
                   rounded-full bg-transparent text-gray-300 overflow-hidden transition-all duration-300 
                   transform hover:scale-110 shadow-md hover:shadow-xl"
                >
                  <span
                    className="absolute inset-0 bg-[#1D6332FF] transition-transform duration-300 ease-out 
                     transform scale-x-0 group-hover:scale-x-100 origin-left"
                  ></span>
                  <span className="relative group-hover:text-white">
                    <FaYoutube className="h-4 w-4" />
                  </span>
                </button>
              </a>
            </div>
          </div>

          {/* Contact Us Section */}
          <div className="w-full sm:w-1/4 flex flex-col items-center sm:items-start">
            <h3 className="text-lg font-bold mb-2">Contact Us</h3>
            <ul className="text-sm space-y-1 text-center sm:text-left">
              <li>Phone: +94 711186006</li>
              <li>Email: thisarah@mobitel.lk</li>
              <li>
                Address: No.148/15, Lesley Ranagala Mawatha, Baseline Road,
                Colombo 08. Sri Lanka.
              </li>
            </ul>
          </div>
        </div>
        <div className="bg-white w-full h-[1px] rounded-3xl mt-2"></div>
        <p className="flex flex-col items-center justify-center text-center mt-2">
          © SLTMobitel, All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;