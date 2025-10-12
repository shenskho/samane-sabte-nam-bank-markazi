import React from "react";
import "./Banner.scss";
import { FaCheck, FaTasks } from "react-icons/fa";
import { useNavigate } from "react-router";
const Banner = () => {
  const navigate = useNavigate();
  return (
    <div className="bannerPart">
      <div className="banner_ImagePart">
        <img src="/assets/images/Examing2.jpg" alt="" />
      </div>
      <div className="banner-SloganPart">
        <div className="sloganTitle">
          <h1 className="banner-heder">سامانه جامع آزمون های استخدامی </h1>
          <h4 className="banner-heder-title">مرکز آموزش مدیریت دولتی</h4>

          <p>
            <FaCheck />
            جهت ثبت‌نام در آزمون‌ها، ضروری‌ است حساب کاربری ایجاد نمایید.
          </p>
          <p>
            <FaCheck />
            برای دریافت کارت ورود به جلسه، ابتدا وارد حساب کاربری خود شوید و از
            منو ، کارت ورود به جلسه را انتخاب کنید.
          </p>
          <div className="register-btn-container">
            <div
              className="register-btn"
              onClick={() => navigate("/EmploymentTests")}
            >
              <h5>ثبت‌نام در آزمون‌ها</h5>
            </div>
            {localStorage.getItem("RayanToken") === null ? (
              <div
                className="register-btn-account"
                onClick={() => navigate("/signUpForm")}
              >
                <h5>ايجاد حساب كاربری</h5>
              </div>
            ) : (
              <div
                className="register-btn-account"
                onClick={() => navigate("/profile", { state: true })}
              >
                <h5> دریافت کارت ورود به جسله</h5>
              </div>
            )}
          </div>
        </div>
      </div>
      <div></div>
    </div>
  );
};

export default Banner;
