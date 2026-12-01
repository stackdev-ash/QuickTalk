import React, { useEffect, useState } from "react";
import uselayoutstore from "../store/layoutstore";
import { useLocation } from "react-router-dom";
import usethemestore from "../store/themestore";
import Slidebar from "./Slidebar";
import { motion, AnimatePresence } from "framer-motion";
import ChatWindow from "../pages/chatsection/ChatWindow";

const Layout = ({ children, isThemeDialouge, toggleThemeDialouge }) => {
  const selectedContact = uselayoutstore((state) => state.selectedContact);
  const location = useLocation();
  const [ismobile, setismobile] = useState(window.innerWidth < 768);
  const { theme, settheme } = usethemestore();

  useEffect(() => {
    const handleresize = () => {
      setismobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleresize);
    return () => window.removeEventListener("resize", handleresize);
  }, []);

  const themeBackgrounds = {
    dark: "bg-gradient-to-br from-gray-500 to-gray-900 text-white",
    white: "bg-gradient-to-br from-white to-gray-100 text-gray-900",
  };

  return (
    <div className={`flex h-screen ${themeBackgrounds[theme]}`}>
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <Slidebar />
      </div>

      {/* Main Content */}
      <div className={`flex-1 overflow-hidden ${!ismobile ? "flex" : "block"}`}>
        {children}

        {(!ismobile || selectedContact) && (
          <div className="flex-1">
            <ChatWindow />
          </div>
        )}
      </div>

      {/* Theme Dialog */}
      <AnimatePresence>
        {isThemeDialouge && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={toggleThemeDialouge}
          >
            <div
              className={`${
                theme === "dark"
                  ? "bg-gray-800 text-white"
                  : "bg-white text-gray-900"
              } p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4 border ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold mb-6 text-center">
                Choose Theme
              </h3>
              <div className="space-y-3">
                {["dark", "white"].map((themeOption) => (
                  <button
                    key={themeOption}
                    onClick={() => {
                      settheme(themeOption);
                      // toggleThemeDialouge();
                    }}
                    className={`w-full p-4 text-left rounded-xl transition-all duration-300 border cursor-pointer ${
                      theme === themeOption
                        ? "bg-blue-600 text-white border-blue-500 shadow-lg"
                        : theme === "dark"
                          ? "bg-gray-700 hover:bg-gray-600 border-gray-600 text-gray-200"
                          : "bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-800"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-4 h-4 rounded-full ${
                          themeOption === "dark" ? "bg-gray-800" : "bg-white"
                        } border-2 ${
                          themeOption === "dark"
                            ? "border-gray-600"
                            : "border-gray-300"
                        }`}
                      />
                      <span className="font-medium">
                        {themeOption.charAt(0).toUpperCase() +
                          themeOption.slice(1)}{" "}
                        Mode
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={toggleThemeDialouge}
                className="mt-6 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition duration-200"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
