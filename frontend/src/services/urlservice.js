import axios from "axios";
const apiurl = `${import.meta.env.VITE_API_URL}`;

const axiosinstance = axios.create({
    baseURL: apiurl,
    withCredentials: true
});

export default axiosinstance;