import axiosinstance from "./urlservice"

export const sendotp = async (PhoneNumber, PhoneSuffix, email) => {
  try {
    const response = await axiosinstance.post('/auth/sendotp', { PhoneNumber, PhoneSuffix, email });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};

export const verifyotp = async (PhoneNumber, PhoneSuffix, email, otp) => {
  try {
    const response = await axiosinstance.post('/auth/verifyotp', { PhoneNumber, PhoneSuffix, email, otp });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};