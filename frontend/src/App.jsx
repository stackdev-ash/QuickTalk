import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Login from "./pages/userlogin/Login";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ProtectedRoute, PublicRoute } from "./protected";
import HomePage from "./components/HomePage";
import UserDetails from "./components/UserDetails";
import Setting from "./pages/settignsection/Setting";
import useuserstore from "./store/useuserstore";
import { useEffect } from "react";
import { disconnectsocket, initializeSocket } from "./services/chatservice";
import { userchatstore } from "./store/chatstore";

function App() {
  const { user } = useuserstore();
  const { setcurrentuser, initSocketlistener, cleanup } = userchatstore();
  useEffect(() => {
    if (user?._id) {
      const socket = initializeSocket();

      if (socket) {
        setcurrentuser(user);
        initSocketlistener();
      }
    }
    return () => {
      cleanup();
      disconnectsocket();
    };
  }, [user, setcurrentuser, initSocketlistener, cleanup]);
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <BrowserRouter>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/user-login" element={<Login />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/user-profile" element={<UserDetails />} />
            <Route path="/setting" element={<Setting />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;