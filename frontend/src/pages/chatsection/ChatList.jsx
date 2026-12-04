import React, { useState } from "react";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import uselayoutstore from "../../store/layoutstore";
import { FaPlus, FaSearch } from "react-icons/fa";
import { motion } from "framer-motion";
import { format, isToday } from "date-fns";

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

  return (
    <div className="h-full flex flex-col w-full overflow-hidden pb-16 md:pb-0">
      {/* Header */}
      <div className={headerStyle}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            Quick Talk
          </h2>
          <button
            className={`p-3 rounded-2xl transition-all duration-300 bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-xl hover:shadow-2xl transform hover:scale-105`}
            title="New Chat"
          >
            <FaPlus size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <FaSearch
            className={`absolute left-4 top-1/2 transform -translate-y-1/2 ${
              theme === "dark" ? "text-gray-400" : "text-gray-500"
            } z-10`}
            size={18}
          />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchterm}
            onChange={(e) => setsearchterm(e.target.value)}
            className={`${inputStyle} pl-12`}
          />
        </div>
      </div>

      {/* Contact List */}
      <div
        className={`flex-1 overflow-y-auto p-4 space-y-3 ${
          theme === "dark"
            ? "bg-gradient-to-r from-gray-800 to-gray-900"
            : "bg-gradient-to-r from-white to-gray-100"
        } backdrop-blur-sm`}
      >
        {filtercontact?.length > 0 ? (
          filtercontact.map((contact, index) => (
            <div
              key={contact._id || index}
              className={contactItemStyle(selectedContact?._id === contact._id)}
              onClick={() => setselectedContact(contact)}
            >
              <div className="flex items-center space-x-4">
                {/* Profile Image */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 ring-2 ring-current ring-opacity-20">
                    {contact?.profileimage ? (
                      <img
                        src={contact.profileimage}
                        alt={contact.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center text-xl font-bold ${
                          selectedContact?._id === contact._id
                            ? "bg-blue-400/20"
                            : theme === "dark"
                              ? "bg-gray-700/50"
                              : "bg-gray-200/50"
                        }`}
                      >
                        {contact?.username?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                  {/* Online Status */}
                  <div
                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 ${
                      selectedContact?._id === contact._id
                        ? "border-white"
                        : theme === "dark"
                          ? "border-gray-800"
                          : "border-white"
                    } ${contact?.isonline ? "bg-green-500" : "bg-gray-400"}`}
                  />
                </div>

                {/* Contact Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate mb-1">
                    {contact?.username}
                  </h3>
                  <p
                    className={`text-sm truncate ${
                      selectedContact?._id === contact._id
                        ? "text-blue-100"
                        : theme === "dark"
                          ? "text-gray-400"
                          : "text-gray-600"
                    }`}
                  >
                    {contact?.conversation?.lastmessage?.content ||
                      "No messages yet"}
                  </p>
                </div>

                {/* Time/Unread indicator */}
                <div className="flex flex-col items-end space-y-2">
                  <span
                    className={`text-xs ${
                      selectedContact?._id === contact._id
                        ? "text-blue-100"
                        : theme === "dark"
                          ? "text-gray-500"
                          : "text-gray-500"
                    }`}
                  >
                    {contact?.lastseen
                      ? isToday(new Date(contact.lastseen))
                        ? format(new Date(contact.lastseen), "HH:mm")
                        : format(new Date(contact.lastseen), "dd MMM HH:mm")
                      : ""}
                  </span>
                  {contact?.conversation?.unreadcount > 0 &&
                    contact?.conversation?.lastmessage?.sender !==
                      user?._id && (
                      <div className="w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center font-bold">
                        {contact.conversation.unreadcount > 9
                          ? "9+"
                          : contact.conversation.unreadcount}
                      </div>
                    )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div
            className={`text-center py-12 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            <div
              className={`w-20 h-20 rounded-3xl mx-auto mb-4 flex items-center justify-center ${
                theme === "dark" ? "bg-gray-800/50" : "bg-gray-200/50"
              } backdrop-blur-sm`}
            >
              <FaSearch size={40} className="opacity-50" />
            </div>
            <p className="text-xl font-semibold mb-2">
              {searchterm ? "No conversations found" : "No conversations yet"}
            </p>
            <p className="text-sm opacity-75">
              {searchterm
                ? "Try a different search term"
                : "Start chatting with someone new"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;