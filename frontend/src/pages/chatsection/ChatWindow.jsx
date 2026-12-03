import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import uselayoutstore from "../../store/layoutstore";
import { userchatstore } from "../../store/chatstore";
import {
  FaPaperPlane,
  FaSmile,
  FaPaperclip,
  FaVideo,
  FaEllipsisV,
  FaArrowLeft,
  FaTimes,
} from "react-icons/fa";
import { FaPhoneAlt } from "react-icons/fa";
import { isToday, isYesterday, format } from "date-fns";
import EmojiPicker from "emoji-picker-react";
import Messagebubble from "./Messagebubble";
import { getsocket } from "../../services/chatservice";

const isvalidate = (date) => {
  return date instanceof Date && !isNaN(date);
};

const ChatWindow = () => {
  const { theme } = usethemestore();
  const { user } = useuserstore();
  const socket = getsocket();
  const { selectedContact, setselectedContact } = uselayoutstore();
  const {
    messages,
    loading,
    sendmessage,
    receivemessage,
    fetchmessages,
    fetchconversation,
    conversation,
    starttyping,
    isusertyping,
    stoptyping,
    getuserlastseen,
    isuseronline,
    cleanup,
    deletemessage,
    addReactions,
  } = userchatstore();
  const [message, setMessage] = useState("");
  const [filepreview, setfilepreview] = useState(null);
  const [showemojipicker, setemojipicker] = useState(false);
  const [selectedfile, setselectedfile] = useState(null);
  const typingtimeoutref = useRef(null);
  const emojipickerref = useRef(null);
  const messagesEndRef = useRef(null);
  const fileinputref = useRef(null);
  const textareaRef = useRef(null);

  function autoResize(el) {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }

  const online = isuseronline(selectedContact?._id);
  const lastseen = getuserlastseen(selectedContact?._id);
  const isTyping = isusertyping(selectedContact?._id);
  useEffect(() => {
    if (selectedContact?._id && conversation?.data?.length > 0) {
      const conv = conversation.data.find((c) =>
        c.participants.some((p) => p._id === selectedContact._id),
      );
      if (conv?._id) {
        fetchmessages(conv._id);
      }
    }
  }, [selectedContact, conversation]);
  useEffect(() => {
    fetchconversation();
  }, []);

  const scrolltobottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  };

  useEffect(() => {
    scrolltobottom();
  }, [messages]);

  useEffect(() => {
    if (message && selectedContact) {
      starttyping(selectedContact?._id);

      if (typingtimeoutref.current) {
        clearTimeout(typingtimeoutref.current);
      }

      typingtimeoutref.current = setTimeout(() => {
        stoptyping(selectedContact?._id);
      }, 2000);
    }
    return () => {
      if (typingtimeoutref.current) {
        clearTimeout(typingtimeoutref.current);
      }
    };
  }, [message, selectedContact, starttyping, stoptyping]);

  if (!selectedContact) {
    return (
      <div
        className={`
        flex-1 flex items-center justify-center min-h-screen p-8
        ${
          theme === "dark"
            ? "bg-gradient-to-br from-gray-800 to-gray-900"
            : "bg-gradient-to-br from-blue-50 to-indigo-100"
        }
      `}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div
            className={`
            text-6xl mb-6
            ${theme === "dark" ? "text-gray-600" : "text-gray-400"}
          `}
          >
            💬
          </div>
          <h3
            className={`
            text-2xl font-semibold mb-2
            ${theme === "dark" ? "text-gray-300" : "text-gray-600"}
          `}
          >
            Select a conversation
          </h3>
          <p
            className={`
            ${theme === "dark" ? "text-gray-400" : "text-gray-500"}
          `}
          >
            Choose from your existing conversations or start a new one
          </p>
        </motion.div>
      </div>
    );
  }

  const handleSendMessage = async () => {
    if (!selectedContact) {
      return;
    }
    setfilepreview(null);
    try {
      const formdata = new FormData();
      formdata.append("senderId", user?._id);
      formdata.append("receiverId", selectedContact?._id);
      if (!user?._id || !selectedContact?._id) {
        console.error("Missing senderId or receiverId");
        return;
      }
      const status = online ? "delivered" : "sent";
      formdata.append("messagestatus", status);
      if (message.trim()) {
        formdata.append("content", message.trim());
      }
      if (selectedfile) {
        formdata.append("files", selectedfile);
      }
      if (!message.trim() && !selectedfile) {
        return;
      }
      await sendmessage(formdata);

      setMessage("");
      setfilepreview(null);
      setselectedfile(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (error) {
      console.error("failed to send message", error);
    }
  };

  const renderdateseperator = (date) => {
    if (!isvalidate(date)) {
      return null;
    }
    let datestring;
    if (isToday(date)) {
      datestring = "Today";
    } else if (isYesterday(date)) {
      datestring = "Yesterday";
    } else {
      datestring = format(date, "EEEE,MMMM d");
    }
    return (
      <div className="flex justify-center my-4 ">
        <span
          className={`px-4 py-2 rounded-full text-sm ${
            theme === "dark"
              ? "bg-gradient-to-br from-blue-50 to-indigo-100 text-black"
              : "bg-gradient-to-br from-gray-800 to-gray-900 text-white"
          }`}
        >
          {datestring}
        </span>
      </div>
    );
  };

  const handlefilechange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setselectedfile(file);
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        setfilepreview(URL.createObjectURL(file));
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const groupedmessages = Array.isArray(messages)
    ? messages.reduce((acc, message) => {
        if (!message.createdAt) return acc;
        const date = new Date(message.createdAt);
        if (isvalidate(date)) {
          const datestring = format(date, "yyyy-MM-dd");
          if (!acc[datestring]) {
            acc[datestring] = [];
          }
          acc[datestring].push(message);
        } else {
          console.error("message date invalid", message);
        }
        return acc;
      }, {})
    : {};

  const handlereaction = (emoji, messageId) => {
    addReactions(messageId, emoji);
  };

  const handleVideoCall = () => {
    if (selectedContact && online) {
      const { initiateCall } = useVideoCallStore.getState();
      const avatar = selectedContact?.profileimage;
      initiateCall(
        selectedContact?._id,
        selectedContact?.username,
        avatar,
        "video",
      );
    } else {
      alert("User is offline. Cannot Initiate the Call");
    }
  };

  const themeStyles = {
    container:
      theme === "dark"
        ? "bg-gradient-to-br from-gray-800 to-gray-900"
        : "bg-gradient-to-br from-blue-50 to-indigo-100",

    header:
      theme === "dark"
        ? "bg-gradient-to-r from-gray-800/95 to-gray-900/95 border-gray-700/50"
        : "bg-gradient-to-r from-white/95 to-gray-50/95 border-white/30",

    messageArea: theme === "dark" ? "bg-gray-800/20" : "bg-white/20",

    inputContainer:
      theme === "dark"
        ? "bg-gradient-to-r from-gray-800/80 to-gray-900/80 border-gray-700/50"
        : "bg-gradient-to-r from-white/80 to-gray-100/80 border-white/30",

    input:
      theme === "dark"
        ? "bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-blue-500"
        : "bg-white/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:border-blue-500",
  };

  return (
    <>
      <div className={`flex-1 flex flex-col h-screen ${themeStyles.container}`}>
        {/* Header */}
        <div
          className={`
        ${themeStyles.header}
        backdrop-blur-xl p-4 border-b sticky top-0 z-20
      `}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <button
                  className="mr-2 focus:outline-none"
                  onClick={() => setselectedContact(null)}
                >
                  <FaArrowLeft className="h-4 w-4 cursor-pointer" />
                </button>
                <div className="relative">
                  <div
                    className={`
                  w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg
                  ${
                    theme === "dark"
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                      : "bg-gradient-to-r from-blue-400 to-purple-500 text-white"
                  }
                `}
                  >
                    <img
                      src={selectedContact?.profileimage}
                      alt={selectedContact?.username}
                      className="w-12 h-12 rounded-full"
                    />
                  </div>
                  {online ? (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  ) : (
                    ""
                  )}
                </div>

                <div>
                  <h3
                    className={`
                  font-semibold text-lg
                  ${theme === "dark" ? "text-white" : "text-gray-900"}
                `}
                  >
                    {selectedContact?.username || "Unknown User"}
                  </h3>
                  {isTyping ? (
                    <div>Typing...</div>
                  ) : (
                    <p
                      className={`
                  text-sm
                  ${theme === "dark" ? "text-green-400" : "text-green-600"}
                `}
                    >
                      {online
                        ? "Online"
                        : lastseen
                          ? `LastSeen ${format(new Date(lastseen), "HH:mm")}`
                          : "Offline"}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {[FaVideo, FaPhoneAlt].map((Icon, index) => (
                <button
                  key={index}
                  className={`
                  p-3 rounded-full transition-all duration-300
                  ${
                    theme === "dark"
                      ? "hover:bg-gray-700 text-gray-300 hover:text-white"
                      : "hover:bg-gray-200 text-gray-600 hover:text-gray-800"
                  }
                `}
                >
                  <Icon />
                </button>
              ))}
              <button
                className={`
                  p-3 rounded-full transition-all duration-300
                  ${
                    theme === "dark"
                      ? "hover:bg-gray-700 text-gray-300 hover:text-white"
                      : "hover:bg-gray-200 text-gray-600 hover:text-gray-800"
                  }
                `}
              >
                <FaEllipsisV />
              </button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div
          className={`
        flex-1 overflow-y-auto p-4 space-y-4 ${themeStyles.messageArea} custom-scrollbar
      `}
        >
          {Object.entries(groupedmessages).map(([date, msgs]) => (
            <React.Fragment key={date}>
              {renderdateseperator(new Date(date))}
              {(Array.isArray(msgs) ? msgs : [])
                .filter(
                  (msg) =>
                    String(msg.conversation) ===
                    String(selectedContact?.conversation?._id),
                )
                .map((msg) => (
                  <Messagebubble
                    key={msg._id || msg.tempId}
                    message={msg}
                    theme={theme}
                    currentuser={user}
                    onreact={handlereaction}
                    deletemessage={deletemessage}
                  />
                ))}
            </React.Fragment>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div
          className={`
    ${themeStyles.inputContainer}
    backdrop-blur-xl px-2 py-4 border-t
  `}
        >
          <div className="flex items-center relative">
            {/* Paperclip */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`
        p-2 rounded-full transition-colors duration-200
        ${
          theme === "dark"
            ? "hover:bg-gray-700 text-gray-400 hover:text-white"
            : "hover:bg-gray-200 text-gray-500 hover:text-gray-700"
        }
      `}
              onClick={() => fileinputref.current?.click()}
            >
              <FaPaperclip />
              <input
                ref={fileinputref}
                type="file"
                className="hidden"
                onChange={handlefilechange}
                accept="image/*,video/*"
              />
            </motion.button>

            {/* File Preview */}
            {filepreview && (
              <div className="absolute -top-36 left-10 w-auto p-1 bg-black/50 rounded">
                <img src={filepreview} alt="preview" className="h-20 rounded" />
                <button
                  onClick={() => {
                    setselectedfile(null);
                    setfilepreview(null);
                  }}
                  className="absolute top-0 right-0 bg-red-500 p-1 rounded-full text-white"
                >
                  <FaTimes className="h-3 w-3" />
                </button>
              </div>
            )}
            <div className="flex-1 mx-2 relative">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  autoResize(e.target);
                }}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className={`
      w-full px-3 py-2 pr-10 rounded-lg border resize-none transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
      ${themeStyles.input}
    `}
                style={{ height: "auto", overflow: "hidden" }}
              />

              {/* Emoji Button */}
              <button
                className="absolute inset-y-0 right-0 pr-2 flex items-center"
                onClick={() => setemojipicker(!showemojipicker)}
              >
                <FaSmile
                  className={`h-5 w-5 mx-2 mb-0.5 ${themeStyles.icon}`}
                />
              </button>

              {/* Emoji Picker */}
              {showemojipicker && (
                <div
                  ref={emojipickerref}
                  className="absolute bottom-10 right-0 z-50"
                >
                  <EmojiPicker
                    onEmojiClick={(e) => {
                      setMessage((prev) => prev + e.emoji);
                      setemojipicker(false);
                      // resize after emoji inserted
                      setTimeout(() => autoResize(textareaRef.current), 0);
                    }}
                    theme={theme}
                  />
                </div>
              )}
            </div>

            {/* Send */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSendMessage}
              disabled={!message.trim() && !selectedfile}
              className={`
        p-2 rounded-full transition-colors duration-200
        ${
          message.trim()
            ? "bg-blue-500 text-white hover:bg-blue-600"
            : theme === "dark"
              ? "bg-gray-700 text-gray-500 cursor-not-allowed"
              : "bg-gray-300 text-gray-400 cursor-not-allowed"
        }
      `}
            >
              <FaPaperPlane />
            </motion.button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatWindow;