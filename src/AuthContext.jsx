import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("FullName", `${userData.UserInfo.UserFirstName} ${userData.UserInfo.UserLastName}`);

    localStorage.setItem("Apllicant", userData.UserInfo.UserApplicantRef);
    localStorage.setItem("RayanToken", `Bearer ${userData.Token}`);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("UserName", userData.UserInfo.UserName);
    localStorage.setItem("UserEmail", userData.UserInfo.UserEmail);
    localStorage.setItem("UserImageRef", userData.UserInfo?.UserImageRef);
    
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("RayanToken");
    localStorage.removeItem("Apllicant");
    localStorage.removeItem("FullName");
    localStorage.removeItem("UserName");
        localStorage.removeItem("UserImageRef");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

// import {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   useCallback,
// } from "react";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   // const [token, setToken] = useState(localStorage.getItem("RayanToken") || "");

//   // بررسی ورود کاربر هنگام بارگذاری صفحه
//   useEffect(() => {
//     const storedUser = localStorage.getItem("user");
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   // دریافت توکن از API
//   const fetchToken = useCallback(async (username,password) => {
//     try {
//       const response = await fetch("/api/auth", {
//         headers: {
//           USERNAME: username,
//           PASSWORD: password,
//           DEBUG: true,
//         },
//         method: "post",
//       });
//       const data =  response;
//       console.log(data)
//       // setToken(data.token);
//       localStorage.setItem("RayanToken", data.token);
//     } catch (err) {
//       console.error("Error fetching token:", err);
//     }
//   }, []);

//   // ورود کاربر
//   const login = (username) => {
//     const userData = { username, avatar: "/assets/images/user-avatar.png" };
//     localStorage.setItem("user", JSON.stringify(userData));
//     setUser(userData);
//   };

//   // خروج کاربر
//   const logout = () => {
//     localStorage.removeItem("user");
//     // localStorage.removeItem("RayanToken");
//     setUser(null);
//     // setToken("");
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout, fetchToken }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// // هوک اختصاصی AuthContext
// export const useAuth = () => useContext(AuthContext);
