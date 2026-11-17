import React, { useEffect, useState } from "react";
import uselayoutstore from "../store/layoutstore";
import { useLocation } from "react-router-dom";

const Slidebar = () => {
  const location = useLocation();
  const [ismobile, setismobile] = useState(window.innerWidth < 768);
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

  return (
    <div>
      <h1>sidebar</h1>
    </div>
  );
};

export default Slidebar;