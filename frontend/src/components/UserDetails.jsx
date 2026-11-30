import React, { useState, useEffect } from "react";
import usethemestore from "../store/themestore";
import useuserstore from "../store/useuserstore";
import uselayoutstore from "../store/layoutstore";
import Layout from "./Layout";
import { updateuserprofile } from "../services/userservice";
import { FaCamera, FaPencilAlt, FaCheck, FaSmile } from "react-icons/fa";
import { MdCancel } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import EmojiPicker from "emoji-picker-react";

const UserDetails = () => {
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(null);

  const [isEditingName, setisEditingName] = useState(false);
  const [isEditingAbout, setisEditingAbout] = useState(false);
  const [showNameEmoji, setshowNameEmoji] = useState(false);
  const [showAboutEmoji, setshowAboutEmoji] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, setuser } = useuserstore();

  const { theme } = usethemestore();

  useEffect(() => {
    if (user) {
      setName(user.username || "");
      setAbout(user.about || "");
    }
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (field) => {
    try {
      setLoading(true);
      const formData = new FormData();
      if (field === "name") {
        formData.append("username", name);
        setisEditingName(false);
        setshowNameEmoji(false);
      } else if (field === "about") {
        formData.append("about", about);
        setisEditingAbout(false);
        setshowAboutEmoji(false);
      }

      if (profilePicture && field === "profile") {
        formData.append("profileimage", profilePicture);
      }

      const updated = await updateuserprofile(formData);
      setuser(updated?.data);
      setProfilePicture(null);
      setPreview(null);
      toast.success("Profile Updated");
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to Update Profile");
    }
  };

  const handleEmojiSelect = (emoji, field) => {
    if (field === "name") {
      setName((prev) => prev + emoji.emoji);
      setshowNameEmoji(false);
    } else {
      setAbout((prev) => prev + emoji.emoji);
      setshowAboutEmoji(false);
    }
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`w-[400px] min-h-screen flex border-r ${theme === "dark" ? "bg-gray-800 border-gray-600 text-white" : " bg-white border-gray-200 text-gray-900"}`}
      >
        <div className="w-full rounded-lg p-6 ">
          <div className="flex items-center mb-6">
            <h1 className="text-2xl font-bold">Profile</h1>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col items-center">
              <div className="relative group">
                <img
                  src={preview || user?.profileimage}
                  alt="profile picture"
                  className="h-52 w-52 rounded-full mb-2 object-cover"
                />
                <label
                  htmlFor="profileUpload"
                  className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer "
                >
                  <div className="text-white text-center ">
                    <FaCamera className="h-8 w-8 mx-auto mb-2" />
                    <span className="text-sm">Change</span>
                  </div>

                  <input
                    type="file"
                    id="profileUpload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            {preview && (
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={() => {
                    handleSave("profile");
                  }}
                  className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded"
                >
                  {loading ? "Saving..." : "Change"}
                </button>
                <button
                  onClick={() => {
                    setProfilePicture(null);
                    setPreview(null);
                  }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                >
                  Discard
                </button>
              </div>
            )}

            <div
              className={`relative p-4 ${theme === "dark" ? "bg-gray-700 " : "bg-gray-100"} shadow-sm rounded-lg`}
            >
              <label
                htmlFor="name"
                className="block text-sm font-medium mb-1 text-gray-400 text-start"
              >
                Your name
              </label>
              <div className="flex items-center">
                {isEditingName ? (
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={` w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 ${theme === "dark" ? "bg-gray-800 text-white" : " bg-white text-black "}`}
                  />
                ) : (
                  <span className="w-full px-3 py-2">
                    {user?.username || name}
                  </span>
                )}

                {isEditingName ? (
                  <>
                    <button
                      onClick={() => handleSave("name")}
                      className="ml-2 focus:outline-none"
                    >
                      <FaCheck className="h-5 w-5 text-green-500" />
                    </button>

                    <button
                      onClick={() => setshowNameEmoji(!showNameEmoji)}
                      className="ml-2 focus:outline-none"
                    >
                      <FaSmile className="h-5 w-5 text-yellow-500" />
                    </button>

                    <button
                      onClick={() => {
                        setisEditingName(false);
                        setshowNameEmoji(false);
                      }}
                      className="ml-2 focus:outline-none"
                    >
                      <MdCancel className="h-5 w-5 text-gray-500" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setisEditingName(!isEditingName)}
                    className="ml-2 focus:outline-none"
                  >
                    <FaPencilAlt className="h-5 w-5 text-gray-400 cursor-pointer" />
                  </button>
                )}
              </div>
              {showNameEmoji && (
                <div className="absolute z-10 -top-80">
                  <EmojiPicker
                    onEmojiClick={(emoji) => handleEmojiSelect(emoji, "name")}
                  />
                </div>
              )}
            </div>
            <div
              className={`relative p-4 ${theme === "dark" ? "bg-gray-700 " : "bg-gray-100"} shadow-sm rounded-lg`}
            >
              <label
                htmlFor="name"
                className="block text-sm font-medium mb-1 text-gray-400 text-start"
              >
                About
              </label>
              <div className="flex items-center">
                {isEditingAbout ? (
                  <input
                    id="about"
                    type="text"
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    className={` w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 ${theme === "dark" ? "bg-gray-800 text-white" : " bg-white text-black "}`}
                  />
                ) : (
                  <span className="w-full px-3 py-2">
                    {user?.about || about}
                  </span>
                )}

                {isEditingAbout ? (
                  <>
                    <button
                      onClick={() => handleSave("about")}
                      className="ml-2 focus:outline-none"
                    >
                      <FaCheck className="h-5 w-5 text-green-500" />
                    </button>

                    <button
                      onClick={() => setshowAboutEmoji(!showAboutEmoji)}
                      className="ml-2 focus:outline-none"
                    >
                      <FaSmile className="h-5 w-5 text-yellow-500" />
                    </button>

                    <button
                      onClick={() => {
                        setisEditingAbout(false);
                        setshowAboutEmoji(false);
                      }}
                      className="ml-2 focus:outline-none"
                    >
                      <MdCancel className="h-5 w-5 text-gray-500" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setisEditingAbout(!isEditingAbout)}
                    className="ml-2 focus:outline-none"
                  >
                    <FaPencilAlt className="h-5 w-5 text-gray-400 cursor-pointer" />
                  </button>
                )}
              </div>
              {showAboutEmoji && (
                <div className="absolute z-10 -top-80">
                  <EmojiPicker
                    onEmojiClick={(emoji) => handleEmojiSelect(emoji, "about")}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default UserDetails;