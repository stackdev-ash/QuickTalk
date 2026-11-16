import React, { useState, useEffect } from "react";
import {
  sendotp,
  updateuserprofile,
  verifyotp,
} from "../../services/userservice";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import useloginstore from "../../store/useloginstore";
import useuserstore from "../../store/useuserstore";
import usethemestore from "../../store/themestore";
import Spinner from "../../utils/Spinner";
import countries from "../../utils/countriles";
import { useForm } from "react-hook-form";
import {
  FaComments,
  FaPalette,
  FaQuestionCircle,
  FaChevronDown,
  FaArrowLeft,
  FaPlus,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

// validation schema
const loginvalidationschema = yup
  .object()
  .shape({
    PhoneNumber: yup
      .string()
      .nullable()
      .notRequired()
      .matches(/^\d+$/, "Phone Number must be digit")
      .transform((value, originalvalue) =>
        originalvalue?.trim() === "" ? null : value,
      ),
    email: yup
      .string()
      .nullable()
      .notRequired()
      .email("please enter valid email")
      .transform((value, originalvalue) =>
        originalvalue?.trim() === "" ? null : value,
      ),
  })
  .test(
    "at-least-one",
    "either email or phone number is required",
    function (value) {
      return !!(value?.PhoneNumber || value?.email); // !! for strict booleans
    },
  );

const otpvalidationschema = yup.object().shape({
  otp: yup
    .string()
    .length(6, "otp must be exactly 6 digits")
    .required("otp is required"),
});

const profilevalidationschema = yup.object().shape({
  username: yup.string().required("username is required"),
  agreed: yup
    .bool()
    .oneOf([true], "you must agreed to the terms and conditions"),
});

const avatars = [
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Mimi",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Jasper",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Luna",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Zoe",
];

function Login() {
  const { step, setstep, userPhoneData, setuserphonedata, resetloginstate } =
    useloginstore();
  const [selectedcountry, setselectedcountry] = useState(countries[0]);
  const [otp, setotp] = useState(["", "", "", "", "", ""]);
  const [profileimage, setprofileimage] = useState(null);
  const [avatar, setavatar] = useState(avatars[0]);
  const [profilepicturefile, setprofilepicturefile] = useState(null);
  const [showdropdown, setshowdropdown] = useState(false);
  const [searchterm, setsearchterm] = useState("");
  const [error, seterror] = useState("");
  const navigate = useNavigate();
  const { setuser } = useuserstore();
  const [loading, setloading] = useState(false);
  const { theme, settheme } = usethemestore();

  const themes = ["dark", "white"];

  const {
    register: loginregister,
    handleSubmit: handleloginsubmit,
    formState: { errors: loginerrors },
  } = useForm({
    resolver: yupResolver(loginvalidationschema),
  });

  const {
    setValue: setotpvalue,
    handleSubmit: handleotpsubmit,
    formState: { errors: otperrors },
  } = useForm({
    resolver: yupResolver(otpvalidationschema),
  });

  const {
    register: profileregister,
    handleSubmit: handleprofilesubmit,
    formState: { errors: profileerrors },
    watch,
  } = useForm({
    resolver: yupResolver(profilevalidationschema),
  });

  const filtercountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchterm.toLowerCase()) ||
      country.dialCode.includes(searchterm),
  );

  const onLoginSubmit = async (data) => {
    try {
      setloading(true);
      seterror(""); // Clear previous errors

      if (data.email) {
        const response = await sendotp(null, null, data.email);
        if (response.status === "success") {
          toast.info("Otp Sent To Your Email Successfully");
          setuserphonedata({ email: data.email });
          setstep(2);
        }
      } else if (data.PhoneNumber) {
        const response = await sendotp(
          data.PhoneNumber,
          selectedcountry.dialCode,
          null,
        );
        if (response?.status === "success") {
          toast.info("Otp Sent To Your Phone Number Successfully");
          setuserphonedata({
            PhoneNumber: data.PhoneNumber,
            PhoneSuffix: selectedcountry.dialCode,
            email: null,
          });
          setstep(2);
        }
      }
    } catch (err) {
      console.log(err);
      seterror(err?.message || "failed to send otp");
    } finally {
      setloading(false);
    }
  };

  const onOtpSubmit = async () => {
    try {
      setloading(true);
      seterror("");

      if (!userPhoneData) {
        throw new Error("phone data or email data is missing");
      }

      const otpstring = otp.join("");
      let response;

      if (userPhoneData?.email) {
        response = await verifyotp(null, null, userPhoneData.email, otpstring);
      } else {
        response = await verifyotp(
          userPhoneData.PhoneNumber,
          userPhoneData.PhoneSuffix,
          null,
          otpstring,
        );
      }

      if (response?.status === "success") {
        toast.success("otp verified successfully");
        const user = response.data?.user;
        if (user?.username && user?.profileimage) {
          setuser(user);
          toast.success("welcome back to Quick Talk");
          navigate("/");
          resetloginstate();
        } else {
          setstep(3);
        }
      }
    } catch (err) {
      console.log(err);
      seterror(err?.message || "failed to verify otp");
    } finally {
      setloading(false);
    }
  };

  const onProfileSubmit = async (data) => {
    try {
      setloading(true);
      seterror("");

      const formdata = new FormData();
      formdata.append("username", data.username);
      formdata.append("agreed", data.agreed ? "true" : "false");

      if (profilepicturefile) {
        formdata.append("profileimage", profilepicturefile);
      } else {
        formdata.append("profileimage", avatar);
      }

      const response = await updateuserprofile(formdata);
      if (response?.status === "success") {
        setuser(response.data);
        toast.success("Profile updated successfully");
        navigate("/");
        resetloginstate();
      }
    } catch (err) {
      console.log(err);
      seterror(err?.message || "failed to update user profile");
    } finally {
      setloading(false);
    }
  };

  // progress bar
  const [progress, setprogress] = useState(0);
  useEffect(() => {
    if (step === 1) setprogress(33);
    if (step === 2) setprogress(66);
    if (step === 3) setprogress(100);
  }, [step]);

  const handleThemeChange = () => {
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    settheme(themes[nextIndex]);
  };

  const handlefilechange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setprofilepicturefile(file);
      setprofileimage(URL.createObjectURL(file));
    }
  };

  const handleotpchange = (index, value) => {
    const newotp = [...otp];
    newotp[index] = value;
    setotp(newotp);
    setotpvalue("otp", newotp.join(""));
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleback = () => {
    setstep(1);
    setuserphonedata(null);
    setotp(["", "", "", "", "", ""]);
    seterror("");
  };

  const themeBackgrounds = {
    dark: "bg-gradient-to-br from-gray-500 to-gray-900 text-white",
    white: "bg-gradient-to-br from-white to-gray-100 text-gray-900",
  };

  return (
    <div
      className={`min-h-screen flex flex-col p-6 ${themeBackgrounds[theme]}`}
    >
      {/* Top-right buttons */}
      <div className="flex justify-end gap-3 mb-4">
        <button
          onClick={handleThemeChange}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/70 hover:bg-white/90 text-sm font-medium shadow"
        >
          <FaPalette /> Theme
        </button>
        <button
          onClick={() => alert("Need help? Contact support@quicktalk.com")}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/70 hover:bg-white/90 text-sm font-medium shadow"
        >
          <FaQuestionCircle /> Help
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`w-full max-w-md rounded-2xl shadow-lg p-6 md:p-8 ${
            theme === "dark"
              ? "bg-gray-800 text-white"
              : "bg-white text-gray-900"
          }`}
        >
          <div className="flex flex-col items-center mb-6">
            <div className="bg-gradient-to-br from-slate-500 to-slate-700 w-16 h-16 flex items-center justify-center rounded-full shadow">
              <FaComments className="text-white text-3xl" />
            </div>
            <h2 className="mt-3 text-2xl font-bold">Quick Talk Login</h2>
          </div>

          <div className="w-full bg-gray-200 h-2 rounded-full mb-6">
            <motion.div
              className="bg-slate-600 h-2 rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
          )}

          {/* Step 1: Login */}
          {step === 1 && (
            <form
              onSubmit={handleloginsubmit(onLoginSubmit)}
              className="space-y-5"
            >
              <h3 className="text-base font-medium text-center">
                Enter Your Phone Number Or Email To Receive OTP
              </h3>

              <div className="flex gap-2 relative">
                <button
                  type="button"
                  onClick={() => setshowdropdown(!showdropdown)}
                  className={`flex items-center justify-between border rounded-lg px-3 py-2 w-28 text-sm ${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                >
                  {selectedcountry.flag} {selectedcountry.dialCode}
                  <FaChevronDown />
                </button>

                {showdropdown && (
                  <div
                    className={`absolute top-12 left-0 w-64 max-h-56 overflow-y-auto rounded-lg border shadow-lg z-10 ${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <div className="sticky top-0 p-2">
                      <input
                        type="text"
                        placeholder="Search"
                        value={searchterm}
                        onChange={(e) => setsearchterm(e.target.value)}
                        className="w-full px-2 py-1 border rounded-md text-sm"
                      />
                    </div>
                    {filtercountries.map((country) => (
                      <button
                        key={country.alpha2}
                        type="button"
                        onClick={() => {
                          setselectedcountry(country);
                          setshowdropdown(false);
                          setsearchterm("");
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 text-sm"
                      >
                        {country.flag} {country.dialCode} - {country.name}
                      </button>
                    ))}
                  </div>
                )}

                <input
                  {...loginregister("PhoneNumber")}
                  type="text"
                  placeholder="Phone Number"
                  className={`flex-1 px-4 py-2 rounded-lg border focus:ring ${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-slate-500"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-slate-300"
                  }`}
                />
              </div>

              {loginerrors.PhoneNumber && (
                <p className="text-red-500 text-sm">
                  {loginerrors.PhoneNumber.message}
                </p>
              )}

              <div className="flex items-center my-3">
                <div className="flex-grow border-t border-gray-400"></div>
                <span className="px-2 text-gray-500 text-sm">OR</span>
                <div className="flex-grow border-t border-gray-400"></div>
              </div>

              <input
                {...loginregister("email")}
                type="email"
                placeholder="Email (Optional)"
                className={`w-full px-4 py-2 rounded-lg border focus:ring ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-slate-500"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-slate-300"
                }`}
              />
              {loginerrors.email && (
                <p className="text-red-500 text-sm">
                  {loginerrors.email.message}
                </p>
              )}

              {loginerrors.root && (
                <p className="text-red-500 text-sm">
                  {loginerrors.root.message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 px-4 rounded-lg font-semibold transition ${
                  theme === "dark"
                    ? "bg-slate-600 text-white hover:bg-slate-500 disabled:bg-slate-700"
                    : "bg-slate-700 text-white hover:bg-slate-800 disabled:bg-slate-600"
                }`}
              >
                {loading ? <Spinner /> : "Send OTP"}
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <form onSubmit={handleotpsubmit(onOtpSubmit)} className="space-y-6">
              <h3 className="text-lg font-semibold text-center mb-4">
                Please enter OTP sent to your{" "}
                <span className="font-medium text-slate-900 dark:text-slate-500">
                  {userPhoneData?.email
                    ? userPhoneData.email
                    : `${userPhoneData?.PhoneSuffix} ${userPhoneData?.PhoneNumber}`}
                </span>
              </h3>

              <div className="flex justify-between gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    value={digit}
                    id={`otp-${index}`}
                    type="text"
                    maxLength={1}
                    onChange={(e) => handleotpchange(index, e.target.value)}
                    className={`w-12 h-12 text-center text-xl font-semibold rounded-lg border focus:outline-none focus:ring-2 transition ${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white focus:ring-slate-500"
                        : "bg-white border-gray-300 text-gray-900 focus:ring-slate-400"
                    }`}
                  />
                ))}
              </div>

              {otperrors.otp && (
                <p className="text-red-500 text-sm mt-1 text-center">
                  {otperrors.otp.message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 rounded-lg transition text-sm ${
                  theme === "dark"
                    ? "bg-slate-600 text-white hover:bg-slate-500 disabled:bg-slate-700"
                    : "bg-slate-700 text-white hover:bg-slate-800 disabled:bg-slate-600"
                }`}
              >
                {loading ? <Spinner /> : "Verify"}
              </button>

              <button
                type="button"
                onClick={handleback}
                className={`flex items-center justify-center w-full py-2 rounded-lg transition text-sm font-medium gap-2 ${
                  theme === "dark"
                    ? "bg-gray-600 text-white hover:bg-gray-500"
                    : "bg-gray-500 text-white hover:bg-gray-600"
                }`}
              >
                <FaArrowLeft /> Wrong Number? Go Back
              </button>
            </form>
          )}

          {/* Step 3: Profile */}
          {step === 3 && (
            <form
              onSubmit={handleprofilesubmit(onProfileSubmit)}
              className="space-y-5"
            >
              <h3 className="text-lg font-medium text-center">Setup Profile</h3>

              <div className="flex flex-col items-center mb-4">
                <div className="relative w-24 h-24 mb-2">
                  <img
                    src={profileimage || avatar}
                    alt="profile"
                    className="w-24 h-24 rounded-full object-cover"
                  />
                  <label
                    htmlFor="profilepicture"
                    className="absolute bottom-1 right-1 bg-slate-600 text-white p-1 rounded-full cursor-pointer hover:bg-slate-900 transition"
                  >
                    <FaPlus className="w-4 h-4" />
                  </label>
                  <input
                    type="file"
                    id="profilepicture"
                    accept="image/*"
                    onChange={handlefilechange}
                    className="hidden"
                  />
                </div>

                <p
                  className={`font-semibold mb-2 ${
                    theme === "dark" ? "text-white" : "text-black"
                  }`}
                >
                  Choose Avatar
                </p>

                <div className="flex justify-center flex-wrap gap-2">
                  {avatars.map((av, index) => (
                    <img
                      key={index}
                      src={av}
                      alt={`Avatar ${index + 1}`}
                      onClick={() => {
                        setavatar(av);
                        setprofileimage(null);
                        setprofilepicturefile(null);
                      }}
                      className={`w-12 h-12 rounded-full cursor-pointer border-2 transition ${
                        avatar === av && !profileimage
                          ? "border-slate-600 scale-110"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <input
                {...profileregister("username")}
                type="text"
                placeholder="Username"
                className={`w-full px-4 py-2 rounded-lg border focus:ring ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-slate-500"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-slate-300"
                }`}
              />
              {profileerrors.username && (
                <p className="text-red-500 text-sm">
                  {profileerrors.username.message}
                </p>
              )}

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  {...profileregister("agreed")}
                  className="w-4 h-4"
                />
                <label htmlFor="terms" className="text-sm">
                  I agree to the{" "}
                  <a href="#" className="hover:underline text-blue-500">
                    Terms and Conditions
                  </a>
                </label>
              </div>
              {profileerrors.agreed && (
                <p className="text-red-500 text-sm">
                  {profileerrors.agreed.message}
                </p>
              )}

              <button
                type="submit"
                disabled={!watch("agreed") || loading}
                className={`w-full py-2 px-4 rounded-lg font-semibold transition ${
                  !watch("agreed") || loading
                    ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                    : theme === "dark"
                      ? "bg-slate-600 text-white hover:bg-slate-500"
                      : "bg-slate-700 text-white hover:bg-slate-800"
                }`}
              >
                {loading ? <Spinner /> : "Finish"}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default Login;