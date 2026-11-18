import React, { useEffect, useState } from "react";
import usethemestore from "../store/themestore";
import Slidebar from "./Slidebar";

const Layout = ({}) => {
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
    </div>
  );
};

export default Layout;
