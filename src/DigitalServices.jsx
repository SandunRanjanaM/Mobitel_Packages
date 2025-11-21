import { Link } from "react-router-dom";
import Image1 from "./images/Digital Services/1.png";
import Image2 from "./images/Digital Services/2.png";
import Image3 from "./images/Digital Services/3.png";
import Image4 from "./images/Digital Services/4.png";
import Image5 from "./images/Digital Services/5.png";
import Image6 from "./images/Digital Services/6.png";
import Image7 from "./images/Digital Services/7.png";
import Image8 from "./images/Digital Services/8.png";
import back from "./images/back.png";

const DigitalServices = () => {
  return (
    <div>
      <h1 className="justify-center items-center text-3xl font-bold text-[#ffffff] flex flex-cols mb-7">
        DIGITAL SERVICES
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-10">
        <a
          href="https://www.mobitel.lk/selfcare-app"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 " src={Image1} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            SelfCare App
          </span>
        </a>
        <a
          href="https://www.mobitel.lk/my-super-offer"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image2} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            My Super Offer
          </span>
        </a>
        <a
          href="https://match.mobitel.lk/OnlineNumberMatcher/"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image3} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            Match Number
          </span>
        </a>
        <a
          href="https://www.slt.lk/payonline"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image4} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            Pay - SLT Bills
          </span>
        </a>
        <a
          href="https://www.echannelling.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image5} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            eChannelling
          </span>
        </a>
        <a
          href="https://online.mobitel.lk/onlinepay/"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image6} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            Pay Bill/ Recharge
          </span>
        </a>
        <a
          href="https://www.peomobile.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image7} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff]">
            {" "}
            PEOMOBILE
          </span>
        </a>
        <a
          href="https://online.mobitel.lk/ImsiChange/"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-service-item justify-center items-center flex flex-col transition-transform transform hover:scale-105"
        >
          <img className="mb-2 w-30 h-30" src={Image8} alt="SelfCare App" />
          <span className="text-xl font-semibold text-[#ffffff] ">
            SIM Change
          </span>
        </a>
      </div>
      {/* Back Button */}
      <Link to="/">
        <div className="flex flex-col items-center mb-7">
          <img
            src={back}
            alt="Back"
            className="flex flex-col items-centerw-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 hover:scale-110 transition-transform"
          />
        </div>
      </Link>
    </div>
  );
};

export default DigitalServices;
