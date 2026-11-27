import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import uselayoutstore from "../../store/layoutstore";
import { userchatstore } from "../../store/chatstore";
import { isToday, isYesterday, format } from "date-fns";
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
    getuserlastseen,
    isuseronline,
    cleanup,
    deletemessage,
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

  return (
    <>
      <div>chatwindow</div>
    </>
  );
};

export default ChatWindow;