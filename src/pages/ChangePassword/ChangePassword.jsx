import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import Swal from "sweetalert2"; // وارد کردن SweetAlert2
import "./ChangePassword.scss";
import NavbarTop from "../../components/HomePageComp/NavbarTop/NavbarTop";
import { IoMdEye,IoMdEyeOff } from "react-icons/io";
import { textAlign } from "@mui/system";

const ChangePassword = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formData, SetFormData] = useState({});
  const [errorMessage, SeterrorMessage] = useState("");
    const [showLastPass, setShowLastPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showRenewPass, setShowRenewPass] = useState(false);
  const handeleAddParams = (Key, value) => {
    SetFormData((prev) => ({
      ...prev,
      [Key]: value,
    }));
  };
  const isStrongPassword = (password) => {
    if (password) {
      const minLength = 8;
      const hasUpperCase = /[A-Z]/.test(password);
      const hasLowerCase = /[a-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      return (
        password.length >= minLength &&
        hasUpperCase &&
        hasLowerCase &&
        hasNumber &&
        hasSpecialChar
      );
    } else {
      return;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(formData);
    if (formData.lastPass?.trim() === "") {
      SeterrorMessage("رمز عبور قبلی را وارد کنید!");
    } else if (formData.newPass !== formData.RenewPass) {
      SeterrorMessage("رمز عبور جدید با تکرار رمز عبور یکسان نیست!");
    } else if (!isStrongPassword(formData?.newPass)) {
      SeterrorMessage(
        "رمز عبور باید حداقل ۸ کاراکتر، شامل حرف بزرگ، کوچک، عدد و یک کاراکتر خاص باشد!"
      );
    } else {
      SeterrorMessage("");
      try {
        const response = await fetch(
          "https://api.iranrtc.com/api/auth/resetpassword",
          {
            method: "POST",
            headers: {
              Accept: "*/*",
              Authorization: localStorage.getItem("RayanToken"),
              'content-type':'application/json'
            },
            body:JSON.stringify(
                  {
              UserName: localStorage.getItem("UserName"),
              UserPass:formData.lastPass,
              ConfirmNewPassword:formData.newPass,
              NewPassword: formData.RenewPass,
            }),
          }
        );
// {
//   "UserName": "admin",
//   "UserPass": "123456",
//   "NewPassword": "123456",
//   "ConfirmNewPassword": "123456"
// }
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        Swal.fire({
          title: "موفقیت!",
          text: "تغییر رمز شما با موفقیت صورت گرفت.",
          icon: "success",
          confirmButtonText: "ورود مجدد",
          confirmButtonColor: "#04364a", // رنگ دکمه مطابق با تم شما
          customClass: {
            confirmButton: "custom-swal-button",
          },
        }).then((result) => {
          if (result.isConfirmed) {
            // خروج کاربر پس از تأیید
            logout();
            navigate("/LogIn"); // هدایت به صفحه ورود
          }
        });
        console.log(response);
      } catch (error) {
        console.log(error);
      }

      // شبیه‌سازی تغییر رمز عبور (بدون بررسی)

      // نمایش SweetAlert برای تأیید موفقیت
      // Swal.fire({
      //   title: "موفقیت!",
      //   text: "تغییر رمز شما با موفقیت صورت گرفت.",
      //   icon: "success",
      //   confirmButtonText: "ورود مجدد",
      //   confirmButtonColor: "#04364a", // رنگ دکمه مطابق با تم شما
      //   customClass: {
      //     confirmButton: "custom-swal-button",
      //   },
      // }).then((result) => {
      //   if (result.isConfirmed) {
      //     // خروج کاربر پس از تأیید
      //     logout();
      //     navigate("/LogIn"); // هدایت به صفحه ورود
      //   }
      // });
    }
  };

  // اگر کاربر لاگین نکرده باشد، به صفحه ورود هدایت شود
  if (!user) {
    navigate("/LogIn");
    return null;
  }


  return (
    <>
      <div className="change-password-container">
        <h2>تغییر رمز عبور</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group" style={{ position: "relative" }}>
            <p>رمز عبور کنونی</p>
            <input
              type={showLastPass ? "text" : "password"}
              placeholder="رمز عبور کنونی"
              value={formData.lastPass || ""}
               style={{textAlign:'center'}}
              onChange={(e) => handeleAddParams("lastPass", e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowLastPass(!showLastPass)}
              style={{
                position: "absolute",
                right: 10,
           top: "70%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#333",
              }}
              aria-label={showLastPass ? "Hide password" : "Show password"}
            >
              {showLastPass ?<IoMdEye/> : <IoMdEyeOff/>}
            </button>
          </div>

          <div className="input-group" style={{ position: "relative" }}>
            <p>رمز عبور جدید</p>
            <input
              type={showNewPass ? "text" : "password"}
              placeholder="رمز عبور جدید"
              value={formData.newPass || ""}
              onChange={(e) => handeleAddParams("newPass", e.target.value)}
              style={{textAlign:'center'}}
              required
            />
            <button
              type="button"
              onClick={() => setShowNewPass(!showNewPass)}
              style={{
                position: "absolute",
                right: 10,
                top: "70%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#333",
              }}
              aria-label={showNewPass ? "Hide password" : "Show password"}
            >
              {showNewPass ?<IoMdEye/> : <IoMdEyeOff/>}
            </button>
          </div>

          <div className="input-group" style={{ position: "relative" }}>
            <p>تکرار رمز عبور جدید</p>
            <input
              type={showRenewPass ? "text" : "password"}
              placeholder="تکرار رمز عبور جدید"
              value={formData.RenewPass || ""}
               style={{textAlign:'center'}}
              onChange={(e) => handeleAddParams("RenewPass", e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowRenewPass(!showRenewPass)}
              style={{
                position: "absolute",
                right: 10,
           top: "70%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#333",
              }}
              aria-label={showRenewPass ? "Hide password" : "Show password"}
            >
              {showRenewPass ?<IoMdEye/> : <IoMdEyeOff/>}
            </button>
          </div>

          <span className="error-color">{errorMessage}</span>
          <Link to="/LogIn" className="submit-button" onClick={handleSubmit}>
            ثبت رمز عبور جدید
          </Link>
        </form>
      </div>
    </>
  );
};

export default ChangePassword;
