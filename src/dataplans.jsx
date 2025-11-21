import { Link } from "react-router-dom";
import SIM from "./images/sim.png";
import back from "./images/back.png";
const DataPlans = () => {
  return (
    <div className="flex flex-col items-center gap-6 min-h-screen p-4">
      {/* Prepaid Package Link */}
      <div>
        <img
          src={SIM}
          alt="SIM Card"
          className="hover:scale-105 transition-transform absolute 
          top-[155px] left-[80px]
          
          sm:top-[160px] sm:left-[230px]
          md:top-[155px] md:left-[260px]
          lg:top-[150px] lg:left-[650px]
          
          w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 "
        />
        <Link to="/PrepaidButtons">
          <div className="p-4 md:p-6 lg:p-8 rounded-xl shadow-lg flex items-center gap-6 ">
            <button className="rounded-3xl bg-gradient-to-r from-[#003CBCFF] to-[#0076F4FF] text-white text-lg md:text-xl lg:text-2xl font-bold py-6 px-16 md:py-8 md:px-20 lg:py-10 lg:px-24  border-3 border-green-500 ">
              Prepaid
            </button>
          </div>
        </Link>
      </div>

      {/* Postpaid Package Link */}
      <div>
        <img
          src={SIM}
          alt="SIM Card"
          className="hover:scale-105 transition-transform absolute
          top-[295px] left-[80px]
          sm:top-[296px] sm:left-[230px]
          md:top-[325px] md:left-[260px]
          lg:top-[355px] lg:left-[650px]
          w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 "
        />
        <Link to="/PostpaidButtons">
          <div className="p-4 md:p-6 lg:p-8 rounded-xl shadow-lg flex items-center gap-6 ">
            <button className="rounded-3xl bg-gradient-to-r from-[#003CBCFF] to-[#0076F4FF] text-white text-lg md:text-xl lg:text-2xl font-bold py-6 px-16 md:py-8 md:px-20 lg:py-10 lg:px-24  border-3 border-green-500 ">
              Postpaid
            </button>
          </div>
        </Link>
      </div>

      {/* Back Button */}
      <Link to="/home">
        <div className="flex flex-col items-center mt-4">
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

export default DataPlans;
