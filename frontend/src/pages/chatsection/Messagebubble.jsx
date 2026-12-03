import { format } from "date-fns";
import React, { useRef, useState } from "react";
import {
  FaCheck,
  FaCheckDouble,
  FaPlus,
  FaRegCopy,
  FaSmile,
  FaTrash,
} from "react-icons/fa";
import { HiDotsVertical } from "react-icons/hi";
import { RxCross2 } from "react-icons/rx";
import useoutsideclick from "../../hooks/useoutsideclick";
import EmojiPicker from "emoji-picker-react";

const Messagebubble = ({
  message,
  theme,
  onreact,
  currentuser,
  deletemessage,
}) => {
  const [showemojipicker, setshowemojipicker] = useState(false);
  const [showreaction, setshowreaction] = useState(false);
  const messageRef = useRef(null);
  const [showoptions, setshowoptions] = useState(false);
  const optionsRef = useRef(null);

  const emojipickerref = useRef(null);
  const reactionsmenuref = useRef(null);
  const isusermessage =
    (message?.sender?._id || message?.sender) === currentuser?._id;

  const bubbleclass = isusermessage ? "mychat-end" : "mychat-start";

  const bubblecontentclass = isusermessage
    ? `mychat-bubble md:max-w-[50%] min-w-[130px] ${
        theme === "dark"
          ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
          : "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
      }`
    : `mychat-bubble md:max-w-[50%] min-w-[130px] ${
        theme === "dark"
          ? "bg-gradient-to-r from-gray-700 to-gray-800 text-white"
          : "bg-gradient-to-r from-gray-200 to-gray-300 text-black"
      }`;

  const quickReactions = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

  const handlereact = (emoji) => {
    onreact(emoji, message._id);
    setshowemojipicker(false);
    setshowreaction(false);
  };

  useoutsideclick(emojipickerref, () => {
    if (showemojipicker) setshowemojipicker(false);
  });
  useoutsideclick(reactionsmenuref, () => {
    if (showreaction) setshowreaction(false);
  });
  useoutsideclick(optionsRef, () => {
    if (showoptions) setshowoptions(false);
  });

  if (message === 0) {
    return;
  }
  return (
    <div className={`chat ${bubbleclass}`}>
      <div
        className={`${bubblecontentclass} relative group overflow-visible`}
        ref={messageRef}
      >
        <div className="flex justify-center gap-2">
          {message.contentType === "text" && (
            <p className="mr-2">{message.content}</p>
          )}
          {message.contentType === "image" && (
            <div>
              <img
                src={message.imageorvideourl}
                alt="image-video"
                className="rounded-lg max-w-xs"
              />
              <p className="mt-1">{message.content}</p>
            </div>
          )}
          {message.contentType === "video" && (
            <div>
              <video
                src={message.imageorvideourl}
                controls
                className="rounded-lg max-w-xs"
              />
              <p className="mt-1">{message.content}</p>
            </div>
          )}
        </div>
        <div className="self-end flex justify-end items-center gap-1 text-xs opacity-60 mt-2 ml-2">
          <span>
            {message?.createdAt
              ? format(new Date(message.createdAt), "HH:mm")
              : ""}
          </span>

          {isusermessage && (
            <>
              {message.messagestatus === "sent" && <FaCheck size={12} />}
              {message.messagestatus === "delivered" && (
                <FaCheckDouble size={12} />
              )}
              {message.messagestatus === "read" && (
                <FaCheckDouble className="text-blue-600" size={12} />
              )}
            </>
          )}
        </div>

        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <button>
            <HiDotsVertical
              size={22}
              onClick={() => setshowoptions((prev) => !prev)}
              className={`p-1 rounded-full ${
                theme === "dark" ? "text-white" : "text-gray-800"
              }`}
            />
          </button>
        </div>

        <div
          className={`absolute ${
            isusermessage ? "-left-10" : "-right-10"
          } top-1/2 transform -transition-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2`}
        >
          <button
            onClick={() => setshowreaction(!showreaction)}
            className={`p-2 rounded-full ${
              theme === "dark"
                ? "bg-black hover:bg-gray-700"
                : "bg-white hover:bg-gray-100"
            }`}
          >
            <FaSmile
              className={`${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            />
          </button>
        </div>

        {showreaction && (
          <div
            ref={reactionsmenuref}
            className={`absolute -top-8 ${
              isusermessage ? "left-0" : "left-36"
            } transform -translate-x-1/2 flex items-center bg-gray-700 rounded-full px-2 py-1.5 gap-1 shadow-lg z-50 `}
          >
            {quickReactions.map((emoji, index) => (
              <button
                key={index}
                onClick={() => handlereact(emoji)}
                className="hover:scale-125 transition-transform p-1"
              >
                {emoji}
              </button>
            ))}
            <div className="w-[1px] h-5 bg-gray-600 mx-1" />
            <button
              className="hover:bg-white rounded-full p-1"
              onClick={() => setshowemojipicker(true)}
            >
              <FaPlus className="h-4 w-4 text-gray-300" />
            </button>
          </div>
        )}

        {showemojipicker && (
          <div ref={emojipickerref} className="absolute mb-6 right-0 z-50">
            <div className="relative">
              <EmojiPicker
                onEmojiClick={(e) => handlereact(e.emoji)}
                theme={theme}
              />
              <button
                onClick={() => setshowemojipicker(false)}
                className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              >
                <RxCross2 />
              </button>
            </div>
          </div>
        )}

        {message.reaction && message.reaction.length > 0 && (
          <div
            className={`absolute -bottom-2.5 ${
              isusermessage ? "right-3" : "left-3"
            } bg-transparent`}
          >
            {message.reaction.map((r, index) => (
              <span key={index} className="mr-1">
                {r.emoji}
              </span>
            ))}
          </div>
        )}

        {showoptions && (
          <div
            ref={optionsRef}
            className={`absolute top-0 right-1 z-50 w-36 rounded-xl shadow-lg py-2 text-sm ${
              theme === "dark"
                ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                : "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
            }`}
          >
            <button
              onClick={() => {
                if (message.contentType === "text") {
                  navigator.clipboard.writeText(message.content);
                }
                setshowoptions(false);
              }}
              className="flex items-center w-full px-4 py-2 gap-3 rounded-lg"
            >
              <FaRegCopy size={14} />
              <span>Copy</span>
            </button>

            {isusermessage && (
              <button
                onClick={() => {
                  deletemessage(message._id);
                  setshowoptions(false);
                }}
                className="flex items-center w-full px-4 py-2 gap-3 rounded-lg text-red-600"
              >
                <FaTrash className="text-red-600" size={14} />
                <span>Delete</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Messagebubble;