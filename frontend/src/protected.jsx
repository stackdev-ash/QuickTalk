import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useuserstore from "./store/useuserstore";
import { checkuserauth } from "./services/userservice";

export const ProtectedRoute = () => {
  const location = useLocation();
  const { isauthenticated, setuser, clearuser } = useuserstore();

  useEffect(() => {
    const verifyauth = async () => {
      try {
        const result = await checkuserauth();
        if (result?.isauthenticated) {
          setuser(result.user);
        } else {
          clearuser();
        }
      } catch (error) {
        console.error(error);
        clearuser();
      } finally {
        setischecking(false);
      }
    };
    verifyauth();
  }, [setuser, clearuser]);

  if (!isauthenticated) {
    return <Navigate to="/user-login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export const PublicRoute = () => {
  const isauthenticated = useuserstore((state) => state.isauthenticated);
  if (isauthenticated) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};
