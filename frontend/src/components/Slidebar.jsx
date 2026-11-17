import React, { useEffect, useState } from "react";
import uselayoutstore from "../store/layoutstore";
import { Link, useLocation } from "react-router-dom";
import usethemestore from "../store/themestore";
import useuserstore from "../store/useuserstore";
import { FaCog, FaComments, FaUserCircle } from "react-icons/fa";
import { motion } from "framer-motion";
import { RiRadioButtonLine } from "react-icons/ri";

const Slidebar = () => {
  const location = useLocation();
  const [ismobile, setismobile] = useState(window.innerWidth < 768);
  const { theme, settheme } = usethemestore();
  const { user } = useuserstore();
  const { activeTab, setactiveTab, selectedContact } = uselayoutstore();

  useEffect(() => {
    const handleresize = () => {
      setismobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleresize);
    return () => window.removeEventListener("resize", handleresize);
  }, []);

  useEffect(() => {
    if (location.pathname === "/") {
      setactiveTab("chats");
    } else if (location.pathname === "/status") {
      setactiveTab("status");
    } else if (location.pathname === "/user-profile") {
      setactiveTab("profile");
    } else if (location.pathname === "/setting") {
      setactiveTab("setting");
    }
  }, [location, setactiveTab]);

  if (ismobile && selectedContact) {
    return null;
  }

  const sidebarcontent = (
    <>
      <Link
        to="/"
        className={`${ismobile ? "" : "mb-8"} ${
          activeTab === "chats" && "bg-gray-300 shadow-sm rounded-full p-2 "
        } focus:outline-none`}
      >
        <FaComments
          className={`h-6 w-6 ${
            activeTab === "chats"
              ? theme === "dark"
                ? "text-gray-400"
                : ""
              : theme === "dark"
                ? "text-gray-300"
                : "text-gray-800"
          }`}
        />
      </Link>

      <Link
        to="/status"
        className={`${ismobile ? "" : "mb-8"} ${
          activeTab === "status" && "bg-gray-300 shadow-sm rounded-full p-2 "
        } focus:outline-none`}
      >
        <RiRadioButtonLine
          className={`h-6 w-6 ${
            activeTab === "status"
              ? theme === "dark"
                ? "text-gray-400"
                : ""
              : theme === "dark"
                ? "text-gray-300"
                : "text-gray-800"
          }`}
        />
      </Link>
      {!ismobile && <div className="flex-grow" />}

      <Link
        to="/setting"
        className={`${ismobile ? "" : "mb-8"} ${
          activeTab === "setting" && "bg-gray-300 shadow-sm rounded-full p-2 "
        } focus:outline-none`}
      >
        <FaCog
          className={`h-6 w-6 ${
            activeTab === "setting"
              ? theme === "dark"
                ? "text-gray-400"
                : ""
              : theme === "dark"
                ? "text-gray-300"
                : "text-gray-800"
          }`}
        />
      </Link>

      <Link
        to="/user-profile"
        className={`${ismobile ? "" : "mb-8"} ${
          activeTab === "profile" && "bg-gray-300 shadow-sm rounded-full p-2 "
        } focus:outline-none`}
      >
        {user?.profileimage ? (
          <img
            src={user?.profileimage}
            alt="user"
            className="h-6 w-6 rounded-full"
          />
        ) : (
          <FaUserCircle
            className={`h-6 w-6 ${
              activeTab === "profile"
                ? theme === "dark"
                  ? "text-gray-400"
                  : ""
                : theme === "dark"
                  ? "text-gray-300"
                  : "text-gray-800"
            }`}
          />
        )}
      </Link>
    </>
  );
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`${
        ismobile
          ? " fixed bottom-0 left-0 right-0 h-16"
          : "w-16 h-screen border-r-1"
      } ${
        theme === "dark"
          ? "bg-gray-800 text-white border-gray-600"
          : "bg-white text-gray-900 border-gray-300"
      } bg-opacity-90 flex items-center py-4 shadow-lg
      ${ismobile ? "flex-row justify-around" : "flex-col justify-between"}`}
    >
      {sidebarcontent}
    </motion.div>
  );
};

export default Slidebar;