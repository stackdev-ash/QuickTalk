import React, { useState, useEffect } from "react";
import * as yup from "yup";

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

function Login() {
  return (
    <div>
      <h1>Login</h1>
    </div>
  );
}

export default Login;