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

//https://api.iranrtc.com
//https://api.iranrtc.com
// export const fetchToken = async (force = false) => {
//   const cachedToken = localStorage.getItem("RayanToken");
//   const now = Date.now();
//   // فقط اگه توکن نزدیک انقضا باشه (مثلاً 30 ثانیه مونده) یا force باشه، آپدیت کن
//   if (cachedToken && tokenExpiration > now + 1000 * 30 && !force) {
//     return cachedToken;
//   }

//   try {
//     const response = await fetch("/api/auth", {
//       headers: {
//         USERNAME: "S.JAMEIE",
//         PASSWORD: "1156789",
//         DEBUG: true,
//         NOCATCH: true,
//       },
//       method: "POST",
//     });

//     const data = await response.json();
//     localStorage.setItem("RayanToken", data.token);
//     console.log(test);
//     tokenExpiration = now + 1000 * 60 * 5; // 5 دقیقه از حالا
//     return data.token;
//   } catch (err) {
//     throw new Error("خطا در دریافت توکن!");
//   }
// };

// api.interceptors.request.use(async (config) => {
//   const token = await fetchToken();
//   config.headers["Token"] = token;
//   config.headers["Debug"] = true;
//   config.headers["NOCATCH"] = true;
//   return config;
// });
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
