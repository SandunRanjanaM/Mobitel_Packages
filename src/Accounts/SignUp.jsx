import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import back from "./../images/back.png";

const config = {
  profileCheckUrl:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1U--nFdyycaRSCbEjMzQnL5yvuM9veVtjJfGqGShnOMhb7TiwIaQA0u_kqDD5AC6ZKZDfawFYtMyy/pub?gid=86188001&single=true&output=csv",
  submitUrl:
    "https://script.google.com/macros/s/AKfycbyD0rEbKKCzgwKDnNX_ICSEjgyUGkmBEPfXy3_HV9M6iBD8eh2f60KmmCNYmxoXpUcZ/exec"
};

const SignupForm = () => {
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordValid, setPasswordValid] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [existingUsernames, setExistingUsernames] = useState([]);
  const [lastProfileId, setLastProfileId] = useState(null);
  const navigate = useNavigate();

  // Fetch existing usernames and the last ProfileID from the Google Sheets CSV
  const fetchExistingData = async () => {
    try {
      const response = await fetch(config.profileCheckUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.statusText}`);
      }
      const text = await response.text();
      const rows = text.split("\n").map((row) => row.split(","));
      const usernameColumnIndex = rows[0].indexOf("Username"); // Get the index of the 'Username' column
      const profileIdColumnIndex = rows[0].indexOf("ProfileID"); // Get the index of the 'ProfileID' column

      if (usernameColumnIndex !== -1) {
        const usernames = rows
          .slice(1)
          .map((row) => row[usernameColumnIndex].trim());
        setExistingUsernames(usernames);
      }

      if (profileIdColumnIndex !== -1) {
        const profileIds = rows
          .slice(1)
          .map((row) => row[profileIdColumnIndex].trim());
        const lastProfileId = profileIds[profileIds.length - 1];
        setLastProfileId(lastProfileId);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Could not check username availability. Try again later.");
    }
  };

  useEffect(() => {
    fetchExistingData();
  }, []);

  // Generate a unique ProfileID with a timestamp
  const generateUniqueProfileId = () => {
    if (!lastProfileId) return "SLTid0001"; // If no ProfileID exists, start from SLTid0001

    const numericPart = parseInt(lastProfileId.replace("SLTid", ""), 10);
    const nextNumericPart = numericPart + 1;
    const timestamp = Date.now().toString().slice(-4); // Add a timestamp for uniqueness
    return `SLTid${String(nextNumericPart).padStart(4, "0")}_${timestamp}`;
  };

  // Validate the password strength
  const validatePassword = (password) => {
    // If password is empty, do not display any message.
    if (!password) {
      setPasswordValid(false);
      setPasswordError("");
      return;
    }
    // Check for minimum length.
    if (password.length < 8) {
      setPasswordValid(false);
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }
    // Check for required character types.
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValid =
      hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChars;
    setPasswordValid(isValid);
    setPasswordError(
      isValid
        ? ""
        : "Password must contain uppercase, lowercase, numbers, and special characters."
    );
  };

  // Handle changes to the password field and validate on-the-fly.
  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    validatePassword(value);
  };

  // Validate username and password before submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Check if username already exists
    if (existingUsernames.includes(username.trim())) {
      setError("Username already exists. Please choose a different one.");
      return;
    }

    // Check if the password is strong
    if (!passwordValid) {
      setError("Please create a strong password.");
      return;
    }

    // Fetch the latest ProfileID before generating a new one
    await fetchExistingData();

    // Generate a unique ProfileID
    const profileId = generateUniqueProfileId();

    // If all validations pass, proceed with form submission
    const formData = new FormData(e.target);
    formData.append("ProfileID", profileId); // Add the generated ProfileID to the form data

    try {
      const response = await fetch(config.submitUrl, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      // Update the lastProfileId after successful submission
      setLastProfileId(profileId);

      // Navigate to the login page
      navigate("/login");
    } catch (error) {
      console.error("Submission Error:", error);
      setError("There was an error submitting your details. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-white mt-19">
      <h2 className="text-3xl font-bold mb-8">Sign Up</h2>
      {error && (
        <div className="bg-red-500 text-white p-4 mb-4 rounded-lg">{error}</div>
      )}

      <form
        className="border-white p-8 rounded-2xl w-full max-w-md"
        onSubmit={handleSubmit}
      >
        <div className="space-y-6">
          <input
            className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl"
            placeholder="Your Name"
            name="Name"
            type="text"
            required
          />

          <input
            className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl"
            placeholder="Your NIC"
            name="NIC"
            type="text"
            required
          />

          <input
            className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl"
            placeholder="Your Mobile"
            name="Mobile"
            type="text"
            required
          />

          <input
            className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl"
            placeholder="Your Address"
            name="Address"
            type="text"
            required
          />

          <input
            className="bg-gray-800 w-full px-5 py-3 border border-gray-300 rounded-xl"
            placeholder="Your Email"
            name="Email"
            type="email"
            required
          />

          {/* Username Input with Availability Check */}
          <div className="relative">
            <input
              className={`bg-gray-800 w-full px-5 py-3 border ${
                error ? "border-red-500" : "border-gray-300"
              } rounded-xl`}
              placeholder="Your Username"
              name="Username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Password Input with Toggle and Validation */}
          <div className="relative">
            <input
              className="bg-gray-800 w-full px-5 py-3 pr-12 border border-gray-300 rounded-xl"
              placeholder="Your Password"
              name="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={handlePasswordChange}
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <Eye className="text-gray-400" />
              ) : (
                <EyeOff className="text-gray-400" />
              )}
            </button>
          </div>
          {password && (
            <p
              className={`mt-2 text-sm ${
                passwordValid ? "text-green-500" : "text-red-500"
              }`}
            >
              {passwordValid ? "Password is strong." : passwordError}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full mt-8 bg-blue-700 text-white py-3 px-6 rounded-xl hover:bg-blue-700"
        >
          Submit
        </button>
      </form>

      <div className="mt-1 mb-2 text-sm">
        <p>
          Do you have an account?{" "}
          <Link to="/login" className="text-blue-500 hover:underline">
            Log In
          </Link>
        </p>
      </div>

      <div>
        <Link to="/LoginSignUp">
          <div className="flex flex-col items-center mt-4 mb-12">
            <img src={back} alt="Back" className="w-14 h-14" />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default SignupForm;
