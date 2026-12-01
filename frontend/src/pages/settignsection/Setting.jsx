import React, { useState } from "react";
import usethemestore from "../../store/themestore";
import useuserstore from "../../store/useuserstore";
import { logoutuser } from "../../services/userservice";
import { toast } from "react-toastify";
import Layout from "../../components/Layout";

const Setting = () => {
  const [isThemeDialogOpen, setIsDialogOpen] = useState(false);

  const { theme } = usethemestore();
  const { user, clearuser } = useuserstore();

  const toggleThemeDialog = () => {
    setIsDialogOpen(!isThemeDialogOpen);
  };
  const handleLogout = async () => {
    try {
      await logoutuser();
      clearuser();
      toast.success("user logged out successfully");
    } catch (error) {
      console.error("Failed to logout", error);
    }
  };
  return (
    <Layout>
      <div></div>
    </Layout>
  );
};

export default Setting;
