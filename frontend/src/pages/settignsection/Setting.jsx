import React, { useState } from "react";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import { logoutuser } from "../../services/userservice";
import { toast } from "react-toastify";
import Layout from "../../components/Layout";
import {
  FaComment,
  FaMoon,
  FaQuestionCircle,
  FaSearch,
  FaSignOutAlt,
  FaSun,
  FaUser,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const Setting = () => {
  const [isThemeDialogOpen, setIsDialogOpen] = useState(false);

  const { theme } = usethemestore();
  const { user, clearuser } = useuserstore();

  const toggleThemeDialog = () => {
    setIsDialogOpen(!isThemeDialogOpen);
  };
  const handleLogout = async () => {
    try {
      await logoutuser();
      clearuser();
      toast.success("user logged out successfully");
    } catch (error) {
      console.error("Failed to logout", error);
    }
  };
  return (
    <Layout
      isThemeDialouge={isThemeDialogOpen}
      toggleThemeDialouge={toggleThemeDialog}
    >
      <div
        className={`flex h-screen ${theme === "dark" ? "bg-gray-800 text-white" : "bg-white text-gray-900"}`}
      >
        <div
          className={`w-[400px] border-r ${theme === "dark" ? "border-gray-700" : "border-gray-200"}`}
        >
          <div className="p-4">
            <h1 className="text-xl font-semibold mb-4">Settings</h1>
            <div className="relative mb-4">
              <FaSearch className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search Settings"
                className={`w-full ${theme === "dark" ? "bg-gray-800 text-white" : "bg-white text-gray-900"} border-none pl-10 placeholder-gray-400 rounded p-2`}
              />
            </div>

            <div
              className={`flex items-center p-3 gap-4 ${theme === "dark" ? "hover:bg-[#202c33]" : "hover:bg-gray-100"} rounded-lg mb-4 cursor-pointer`}
            >
              <img
                src={user.profileimage}
                alt="profile"
                className="w-14 h-14 rounded-full"
              />

              <div>
                <h2 className="font-semibold">{user?.username}</h2>
                <p className="text-sm text-gray-400">{user?.about}</p>
              </div>
            </div>

            {/* menu items */}
            <div className="h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar">
              <div className="space-y-1">
                {[
                  { icon: FaUser, lable: "Account", href: "/user-profile" },
                  { icon: FaComment, lable: "Chats", href: "/" },
                  { icon: FaQuestionCircle, lable: "Help", href: "/help" },
                ].map((item) => (
                  <Link
                    to={item.href}
                    key={item.lable}
                    className={`w-full flex items-center gap-3 p-2 rounded ${theme === "dark" ? "hover:bg-gray-700 text-white" : "hover:bg-gray-100 text-gray-900"}`}
                  >
                    <item.icon className="h-5 w-5" />
                    <div
                      className={`border-b ${theme === "dark" ? "border-gray-700" : "border-gray-200"} w-full p-4`}
                    >
                      {item.lable}
                    </div>
                  </Link>
                ))}

                {/* theme button */}

                <button
                  onClick={toggleThemeDialog}
                  className={`w-full flex items-center gap-3 p-2 rounded ${theme === "dark" ? "hover:bg-gray-700 text-white" : "hover:bg-gray-100 text-gray-900"}`}
                >
                  {theme === "dark" ? (
                    <FaMoon className="h-5 w-5" />
                  ) : (
                    <FaSun className="h-5 w-5" />
                  )}
                  <div
                    className={`flex flex-col cursor-pointer text-start border-b ${theme === "dark" ? "border-gray-700" : "border-gray-200"} w-full p-2`}
                  >
                    Theme
                    <span className="ml-auto text-sm text-gray-400">
                      {theme.charAt(0).toUpperCase() + theme.slice(1)}
                    </span>
                  </div>
                </button>
              </div>

              <button
                className={`w-full cursor-pointer flex items-center gap-3 p-4 rounded ${theme === "dark" ? "hover:bg-gray-700" : "hover:bg-gray-100"} text-red-500 `}
                onClick={handleLogout}
              >
                <FaSignOutAlt className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Setting;