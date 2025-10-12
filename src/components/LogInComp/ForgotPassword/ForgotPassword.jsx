import React, { useRef, useState, useEffect } from "react";
import { IoMdHome } from "react-icons/io";
import "./ForgotPassword.scss";
import { Link, useNavigate } from "react-router-dom";
import NavbarTop from "../../HomePageComp/NavbarTop/NavbarTop";
import { api } from "../../../apiService";
import Swal from "sweetalert2";
import CountDown from "./countDown";
const ForgotPassword = () => {
  const navigate = useNavigate();

  const [showCodeInput, setShowCodeInput] = useState(false);
  const [nationalCode, setnationalCode] = useState("");
  const [phoneNumber, setphoneNumber] = useState("");
  const [error, seterror] = useState(false);
  const [timeLeft, setTimeLeft] = useState(false); // 90 seconds = 1 min 30 sec
  const [isCounting, setIsCounting] = useState(false);
  const timerRef = useRef(null);

  // Clean up on unmount
  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSubmit = async (event) => {
    if (phoneNumber.trim() === "" || nationalCode.trim() === "") {
      seterror(true);
    } else {
      event.preventDefault();
      console.log(event);
      try {
        const resoponse = await api.post(
          "auth/forgotpassword",
          {
            UserName: nationalCode,
            UserPhoneNumber: phoneNumber,
          },
          {
            headers: {
              DEBUG: true,
              UI: true,
              Authorization: localStorage.getItem("RayanToken"),
            },
          }
        );
        setIsCounting(true);

        const result = ` با استفاده از این رمز وارد حساب کاربری خود شوید و الزاما نسبت به تغییر رمز ورود اقدام نمایید، برای ارسال مجدد رمز عبور موقت بعداز گذشت 5 دقیقه مجدد اقدام نمایید `;
        Swal.fire({
          title: "رمز عبور به شماره همراه شما ارسال گردید ",
          text: result,
          icon: "success",
          confirmButtonText: "متوجه شدم",
        }).then((result) => {
          if (result.isConfirmed) {
          }
        });

        if (resoponse.status === 429) {
          // startCountdown(error.response.data.retry_after_seconds)
        }

        seterror(false);
      } catch (error) {
        if (error.status === 429) {
          const result = `در صورتی که پیام بازیابی رمز عبور برای شما ارسال نگردیده و از صحیح بودم شماره تلفن همراه و کد ملی ثبت شده ی خود اطمینان دارید  موفق به بازیابی رمز عبور خود نشده اید با واحد پشتیبانی (02634164600) تماس حاصل فرمایید`;
          Swal.fire({
            title: "بازیابی رمز عبور",
            text: result,
            icon: "error",
            confirmButtonText: "بستن",
          }).then((result) => {
            if (result.isConfirmed) {
              // navigate('/logIn')
            }
          });
        }

        // startCountdown(error.response.data.retry_after_seconds)
        // {
        //     "Status": 429,
        //     "Message": "\u0644\u0637\u0641\u0627\u064b \u06f5 \u062f\u0642\u06cc\u0642\u0647 \u0635\u0628\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u062a\u0644\u0627\u0634 \u06a9\u0646\u06cc\u062f",
        //     "Error": "Too many SMS requests",
        //     "retry_after_seconds": 219,
        //     "retry_after_minutes": 4
        // }

        seterror(true);
        console.log(error);
      }
    }
  };

  const handleCodeSubmit = (event) => {
    event.preventDefault();
    // navigate("/LogIn");
  };

  return (
    <>
      <NavbarTop hideJobSearch={true} hideRepotBtn={true} />
      <div className="forgotpassContainer">
        <div className="forgotPassword-Container">
          <div className="forgotPass">
            <h1>بازیابی رمز عبور</h1>
            {!showCodeInput ? (
              <form className="login-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  placeholder=" کدملی خود را وارد کنید   "
                  className="form-input"
                  onChange={(e) => setnationalCode(e.target.value)}
                  value={nationalCode}
                />

                <input
                  type="text"
                  placeholder="شماره همراه خود را وارد کنید"
                  className="form-input"
                  value={phoneNumber}
                  onChange={(e) => setphoneNumber(e.target.value)}
                />
                {error ? (
                  <span className="erorr-color">
                    اطلاعات وارد شده صحیح نمی باشد
                  </span>
                ) : (
                  <></>
                )}

                {/* <div className="form-options">
                  <p className="forgot-password">
                    لینک بازیابی را دریافت نکرده‌اید؟
                  </p>
                </div> */}

                <button type="submit" className="login-button">
                  {/* {isCounting ? `زمان باقی‌مانده: ${formatTime(timeLeft)}` : "دریافت کد بازیابی"} onClick={startCountdown} disabled={isCounting} */}
                  {isCounting ? <CountDown /> : " دریافت کد بازیابی"}
                </button>
              </form>
            ) : (
              <form className="login-form" onSubmit={handleCodeSubmit}>
                <input
                  type="text"
                  placeholder="کد دریافتی را وارد کنید"
                  className="form-input"
                />
                {/* <div className="form-options">
                  <p className="forgot-password">
                    لینک بازیابی را دریافت نکرده‌اید؟
                  </p>
                </div> */}
                <button type="submit" className="login-button">
                  ارسال کد
                </button>
              </form>
            )}
          </div>
          <div className="forgotPass-Desc">
            <h1>رمز عبورتان را فراموش کرده‌اید؟</h1>
            <p>
              جای نگرانی نیست. شماره همراه خود را وارد کنید. کد بازیابی رمزعبور
              برای شما ارسال خواهد شد.
            </p>
          </div>
        </div>
      </div>
      <Link to="/">
        <button className="homeBtn" style={{ color: "#fff", fontSize: "20px" }}>
          {/* <IoMdHome /> */}
          خانه
        </button>
      </Link>
    </>
  );
};

export default ForgotPassword;
