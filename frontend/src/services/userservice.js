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

export const updateuserprofile = async (updatedData) => {
  try {
    const response = await axiosinstance.put('/auth/updateprofile', updatedData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};

export const checkuserauth = async () => {
  try {
    const response = await axiosinstance.get('/auth/checkauth');
    if (response.data.status === 'success' && response.data.data) {
      return { isauthenticated: true, user: response.data.data };
    } else {
      return { isauthenticated: false, user: null };
    }
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};

export const logoutuser = async () => {
  try {
    const response = await axiosinstance.delete('/auth/logout');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};

export const getalluser = async () => {
  try {
    const response = await axiosinstance.get('/auth/users');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};