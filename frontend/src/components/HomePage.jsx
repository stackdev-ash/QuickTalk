import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "./Layout";
// import ChatWindow from "../pages/chatsection/ChatWindow";
import { getalluser } from "../services/userservice";
import ChatList from "../pages/chatsection/ChatList";
import uselayoutstore from "../store/layoutstore";
import usethemestore from "../store/themestore";

const HomePage = () => {
  const [allusers, setallusers] = useState([]);
  const { theme } = usethemestore();
  const selectedContact = uselayoutstore((state) => state.selectedContact);

  const getAlluser = async () => {
    try {
      const result = await getalluser();
      if (result.status === "success") {
        setallusers(result.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAlluser();
  }, []);

  const themeBackgrounds = {
    dark: "bg-gradient-to-br from-gray-500 to-gray-900 text-white",
    white: "bg-gradient-to-br from-white to-gray-100 text-gray-900",
  };

  return (
    <div className={`min-h-screen ${themeBackgrounds[theme]}`}>
      <Layout>
        <div className="flex h-screen">
          {/* Chat List Section */}
          <div
            className={`${
              selectedContact ? "hidden md:flex" : "flex"
            } w-full md:w-80 lg:w-[400px] h-full border-r ${
              theme === "dark" ? "border-gray-600" : "border-gray-300"
            }`}
          >
            <ChatList contacts={allusers} />
          </div>

          {/* Chat Window Section */}
          {/* <div className={`${
            selectedContact ? 'flex' : 'hidden md:flex'
          } flex-1 h-full`}>
            {selectedContact ? (
              <ChatWindow />
            ) : <ChatWindow/>}
          </div> */}
        </div>
      </Layout>
    </div>
  );
};

export default HomePage;