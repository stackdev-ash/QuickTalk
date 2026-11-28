import { format } from "date-fns";
import React, { useRef, useState } from "react";
import { FaCheck, FaCheckDouble, FaRegCopy, FaTrash } from "react-icons/fa";
import { HiDotsVertical } from "react-icons/hi";
import useoutsideclick from "../../hooks/useoutsideclick";

const Messagebubble = ({ message, theme, currentuser, deletemessage }) => {
  const messageRef = useRef(null);
  const [showoptions, setshowoptions] = useState(false);
  const optionsRef = useRef(null);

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