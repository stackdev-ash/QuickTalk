import React, { useEffect, useState } from "react";
import uselayoutstore from "../store/layoutstore";
import { useLocation } from "react-router-dom";
import usethemestore from "../store/themestore";
import Slidebar from "./Slidebar";
import { motion, AnimatePresence } from "framer-motion";
import ChatWindow from "../pages/chatsection/ChatWindow";

const Layout = ({ children }) => {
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
    </div>
  );
};

export default Layout;
