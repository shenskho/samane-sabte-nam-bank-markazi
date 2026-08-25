// src/apiService.js
import axios from "axios";

export const api = axios.create({
  baseURL: "https://api.iranrtc.com/api",
});

export const upload = axios.create({
  baseURL: "https://api.iranrtc.com/api/file",
  headers: {
    accept: "*/*",
  },
});

export const apiCard = axios.create({
  baseURL: "http://185.83.199.101:8181/api/v1/Report/get-applicant-card-info?",
});


api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // await fetchToken(true); // توکن رو اجباری آپدیت کن
      // error.config.headers["Token"] = localStorage.getItem("RayanToken");
      return api.request(error.config); // درخواست رو دوباره امتحان کن
    }
    return Promise.reject(error);
  }
);

export const getExamStatuses = async () => {
  const response = await api.get("/examstatus/examstatuses");
  return response.data?.reduce((acc, status) => {
    acc[status.examStatusId] = status.examStatusName;
    return acc;
  }, {});
};

export const getExams = async () => {
  const response = await api.get("/exam/exams");
  return response.data;
};
