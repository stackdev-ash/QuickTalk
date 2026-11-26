import React, { useState } from "react";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import uselayoutstore from "../../store/layoutstore";

const ChatList = ({ contacts }) => {
  const setselectedContact = uselayoutstore(
    (state) => state.setselectedContact,
  );
  const selectedContact = uselayoutstore((state) => state.selectedContact);
  const { theme } = usethemestore();
  const { user } = useuserstore();
  const [searchterm, setsearchterm] = useState("");

  const filtercontact = contacts?.filter((contact) =>
    contact?.username?.toLowerCase().includes(searchterm.toLowerCase()),
  );

  const inputStyle = `
    w-full p-4 rounded-2xl border transition-all duration-300 backdrop-blur-sm
    ${
      theme === "dark"
        ? "bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-400 focus:border-blue-500 focus:bg-gray-800/70"
        : "bg-white/30 border-white/20 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:bg-white/50"
    } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 shadow-lg
  `;

  const contactItemStyle = (isSelected) => `
    p-4 rounded-2xl transition-all duration-300 cursor-pointer border backdrop-blur-sm group
    ${
      isSelected
        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-xl transform scale-[1.02] border-blue-400"
        : theme === "dark"
          ? "bg-gray-800/30 hover:bg-gray-700/50 text-gray-300 hover:text-white border-gray-700/30 hover:border-gray-600/50 hover:shadow-lg"
          : "bg-white/20 hover:bg-white/30 text-gray-900 border-white/20 hover:border-white/30 hover:shadow-lg"
    }
  `;

  const headerStyle = `
    ${
      theme === "dark"
        ? "bg-gradient-to-r from-gray-800 to-gray-900"
        : "bg-gradient-to-r from-white to-gray-100"
    } backdrop-blur-xl p-6 border-b ${
      theme === "dark" ? "border-gray-600/50" : "border-gray-300/50"
    } sticky top-0 z-10
  `;

  return <div>Chatlist</div>;
};

export default ChatList;