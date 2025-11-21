import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from "react-router-dom";
import MainPage from "./MainPage";
import UserForm from "./UserForm";
import DataPlans from "./dataplans";
import PrepaidButtons from "./PrepaidButtons";
import PrepaidDetails from "./PrepaidDetails";
import PostpaidButtons from "./PostpaidButtons";
import PostpaidDetails from "./PostpaidDetails";
import Dashboard from "./Dashboard";
import DigitalServices from "./DigitalServices";
import NewsAndPromotions from "./NewsAndPromotions";
import SimActivation from "./SimActivation";
import Footer from "./Components/Footer";
import ChangePassword from "./Accounts/ChangePassword";
import Account from "./Accounts/Account";
import LoginSignUp from "./Accounts/LoginSignUp";
import Login from "./Accounts/Login";
import SignUp from "./Accounts/SignUp";
import ActivationRecords from "./ActivationRecords";
import EditProfile from "./Accounts/EditProfile";
import Chatbot from "./Chatbot";
import Logo from "./images/sltlogo.png";
import BG from "./images/bg.jpg";

function App() {
  return (
    <Router>
      <div
        className="flex flex-col items-center justify-start min-h-screen"
        style={{
          backgroundImage: `url(${BG})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
      >
        {/* Logo Container */}
        <div className="mb-6 p-8 bg-white rounded-b-4xl shadow-lg w-full max-w-md sm:max-w-1xl md:max-w-xl lg:max-w-3xl">
          <img
            src={Logo}
            alt="SLT Logo"
            className="h-14 sm:h-16 md:h-18 lg:h-20 w-auto mx-auto"
          />
        </div>

        {/* Routing System */}
        <Routes>
          <Route path="/" element={<Navigate to="/LoginSignUp" />} />
          <Route path="/home" element={<MainPage />} />
          <Route path="/find-packages" element={<UserForm />} />
          <Route path="/data-plans" element={<DataPlans />} />
          <Route path="/PrepaidButtons" element={<PrepaidButtons />} />
          <Route path= "/Dashboard" element={<Dashboard />} />
          <Route
            path="/PrepaidDetails/:groupName"
            element={<PrepaidDetails />}
          />
          <Route path="/PostpaidButtons" element={<PostpaidButtons />} />
          <Route
            path="/PostpaidDetails/:groupName"
            element={<PostpaidDetails />}
          />
          <Route path="/DigitalServices" element={<DigitalServices />} />
          <Route path="/NewsAndPromotions" element={<NewsAndPromotions />} />
          <Route path="/LoginSignUp" element={<LoginSignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/account" element={<Account />} />
          <Route path="/EditProfile" element={<EditProfile />} />
          <Route path="/ActivationRecords" element={<ActivationRecords />} />
          <Route path="/SimActivation" element={<SimActivation />} />
          <Route path="/ChangePassword" element={<ChangePassword />} />
        </Routes>
      </div>
      {/* Chatbot Component */}
      <Chatbot />
      <Footer />
    </Router>
  );
}

export default App;