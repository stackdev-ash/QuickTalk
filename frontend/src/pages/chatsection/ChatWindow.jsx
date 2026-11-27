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

  return (
    <>
      <div>chatwindow</div>
    </>
  );
};

export default ChatWindow;