import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import useloginstore from "../../store/useloginstore";
import useuserstore from "../../store/useuserstore";
import usethemestore from "../../store/themestore";
import countries from "../../utils/countriles";
import { useForm } from "react-hook-form";

// validation schema
const loginvalidationschema = yup
  .object()
  .shape({
    PhoneNumber: yup
      .string()
      .nullable()
      .notRequired()
      .matches(/^\d+$/, "Phone Number must be digit")
      .transform((value, originalvalue) =>
        originalvalue?.trim() === "" ? null : value,
      ),
    email: yup
      .string()
      .nullable()
      .notRequired()
      .email("please enter valid email")
      .transform((value, originalvalue) =>
        originalvalue?.trim() === "" ? null : value,
      ),
  })
  .test(
    "at-least-one",
    "either email or phone number is required",
    function (value) {
      return !!(value?.PhoneNumber || value?.email); // !! for strict booleans
    },
  );

const otpvalidationschema = yup.object().shape({
  otp: yup
    .string()
    .length(6, "otp must be exactly 6 digits")
    .required("otp is required"),
});

const profilevalidationschema = yup.object().shape({
  username: yup.string().required("username is required"),
  agreed: yup
    .bool()
    .oneOf([true], "you must agreed to the terms and conditions"),
});

const avatars = [
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Mimi",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Jasper",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Luna",
  "https://api.dicebear.com/6.x/avataaars/svg?seed=Zoe",
];

function Login() {
  const { step, setstep, userPhoneData, setuserphonedata, resetloginstate } =
    useloginstore();
  const [selectedcountry, setselectedcountry] = useState(countries[0]);
  const [otp, setotp] = useState(["", "", "", "", "", ""]);
  const [profileimage, setprofileimage] = useState(null);
  const [avatar, setavatar] = useState(avatars[0]);
  const [profilepicturefile, setprofilepicturefile] = useState(null);
  const [showdropdown, setshowdropdown] = useState(false);
  const [searchterm, setsearchterm] = useState("");
  const [error, seterror] = useState("");
  const navigate = useNavigate();
  const { setuser } = useuserstore();
  const [loading, setloading] = useState(false);
  const { theme, settheme } = usethemestore();

  const themes = ["dark", "white"];

  const {
    register: loginregister,
    handleSubmit: handleloginsubmit,
    formState: { errors: loginerrors },
  } = useForm({
    resolver: yupResolver(loginvalidationschema),
  });

  const {
    setValue: setotpvalue,
    handleSubmit: handleotpsubmit,
    formState: { errors: otperrors },
  } = useForm({
    resolver: yupResolver(otpvalidationschema),
  });

  const {
    register: profileregister,
    handleSubmit: handleprofilesubmit,
    formState: { errors: profileerrors },
    watch,
  } = useForm({
    resolver: yupResolver(profilevalidationschema),
  });

  return (
    <div>
      <h1>Login</h1>
    </div>
  );
}

export default Login;