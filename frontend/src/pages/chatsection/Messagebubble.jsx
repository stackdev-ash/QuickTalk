import React, { useRef, useState } from "react";
import useoutsideclick from "../../hooks/useoutsideclick";

const Messagebubble = ({
  message,
  theme,
  currentuser,
  deletemessage,
}) => {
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
    <div>messagebubble</div>
  );
};

export default Messagebubble;