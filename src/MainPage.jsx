import { Link, useNavigate } from "react-router-dom";

function MainPage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm("Do you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("loggedInUser");
      navigate("/LoginSignUp");
    }
  };
  return (
    <div className="flex flex-col items-center mt-12 gap-5 min-h-screen">
      {/* Button to Navigate to Data Plans */}
      <Link to="/data-plans">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          Data Plans
        </button>
      </Link>
      {/* Button to Navigate to Find Packages */}
      <Link to="/find-packages">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          Find Packages
        </button>
      </Link>
      {/* Button to Navigate to Dashboard */}
      <Link to="/Dashboard">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          Dashboard
        </button>
      </Link>
      {/* Button to Navigate to Digital Services */}
      <Link to="/DigitalServices">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          Digital Services
        </button>
      </Link>
      {/* Button to Navigate to News and Promotions */}
      <Link to="/NewsAndPromotions">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          News and Promotions
        </button>
      </Link>
      {/* Button to Navigate to Accounts */}
      <Link to="/account">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md ">
          Accounts
        </button>
      </Link>
      {/* Button to Navigate to SIM Activation */}
      <button
        onClick={() =>
          window.open(
            "https://mservices.mobitel.lk/SelfSimActivation/",
            "_blank"
          )
        }
        className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md "
      >
        SIM Activation
      </button>
      {/* Button to Navigate to Activation Records */}
      <Link to="/ActivationRecords">
        <button className="w-90 h-17 text-white text-3xl md:text-3xl font-bold border border-white rounded-lg shadow-md">
          Activation Records
        </button>
      </Link>
    </div>
  );
}

export default MainPage;
