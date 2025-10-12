import React, { useEffect, useRef, useState } from "react";
import { BsQrCode } from "react-icons/bs";
import { FaBookReader, FaCheckCircle } from "react-icons/fa";
import { RiLockPasswordLine } from "react-icons/ri";
import {
  IoClose,
  IoDocument,
  IoDocuments,
  IoDocumentText,
  IoNewspaperSharp,
  IoReceipt,
} from "react-icons/io5";
import { FaUserPen, FaBars } from "react-icons/fa6";
import "./ProfileSideBar.scss";
import { Link } from "react-router";

const ProfileSideBar = ({ selectedComponent, setSelectedComponent }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 900) {
        setIsSidebarOpen(false);
        setIsMobile(true);
      } else {
        setIsSidebarOpen(true);
        setIsMobile(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isSidebarOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target)
      ) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSidebarOpen]);

  const showNotAvailableAlert = (componentName) => {
    alert(`در حال حاضر "${componentName}" در دسترس نمی‌باشد.`);
  };

  return (
    <>
      {isMobile && (
        <button
          className="menu-toggle"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          <FaBars />
        </button>
      )}
      <div
        ref={sidebarRef}
        className={`profileSide-Container ${isSidebarOpen ? "open" : "closed"}`}
      >
        <button className="close-btn" onClick={() => setIsSidebarOpen(false)}>
          <IoClose className="sideBar-Close" />
        </button>

        <div className="acountBtns">
          <button
            onClick={() => {
              setSelectedComponent("personal");
              setIsSidebarOpen(false);
            }}
            className={selectedComponent === "personal" ? "active" : ""}
          >
            <FaUserPen />
            مشخصات شخصی
          </button>
          <button
            onClick={() => {
              setSelectedComponent("password");
              setIsSidebarOpen(false);
            }}
            className={selectedComponent === "password" ? "active" : ""}
          >
            <RiLockPasswordLine />
            تغییر رمز عبور
          </button>
          <button
            onClick={() => {
              setSelectedComponent("exams");
              setIsSidebarOpen(false);
            }}
            // onClick={() => showNotAvailableAlert("آزمون‌های من")}
            className={` ${selectedComponent === "exams" ? "active" : ""}`}
            // disabled
          >
            <FaBookReader />
            آزمون‌های من
          </button>
          <button
            onClick={() => {
              setSelectedComponent("applicantCart");
              setIsSidebarOpen(false);
            }}
            className={` ${
              selectedComponent === "applicantCart" ? "active" : ""
            }`}
            // disabled
          >
            <BsQrCode />
            کارت ورود به جلسه
            <span>(آزمون کتبی)</span>
          </button>
          
          <button
            onClick={() => {
              setSelectedComponent("repaireInfo");
              setIsSidebarOpen(false);
            }}
            className={`disabled ${
              selectedComponent === "repaireInfo" ? "active" : ""
            }`}
            // disabled
          >
            <IoReceipt />
            باجه رفع نقص
            {/* <span className="docNotifNum">1</span> */}
          </button>

          <button
            onClick={() => {
              setSelectedComponent("resualtCard");
              setIsSidebarOpen(false);
            }}
            className={` ${
              selectedComponent === "resualtCard" ? "active" : ""
            }`}
            // disabled
          >
            <IoDocumentText />
            کارنامه
            {/* <span className="docNotifNum">1</span> */}
          </button>
               <button
            onClick={() => {
              setSelectedComponent("complanteInfo");
              setIsSidebarOpen(false);
            }}
            className={`  ${
              selectedComponent === "complanteInfo" ? "active" : ""
            }`}
            // disabled
          >
            <IoNewspaperSharp />
           ثبت درخواست
            {/* <span className="docNotifNum">1</span> */}
          </button>

          {/* <button
            onClick={() => showNotAvailableAlert("نتیجه‌ی بررسی مدارک")}
            className={`disabled ${
              selectedComponent === "DocumentReview" ? "active" : ""
            }`}
            // disabled
          >
            <IoDocuments />
            نتیجه‌ی بررسی مدارک
            <span className="docNotifNum">1</span>
          </button> */}
          <button
            onClick={() =>
              showNotAvailableAlert("کارت ورود به جلسه (ارزیابی تکمیلی)")
            }
            className={`disabled ${
              selectedComponent === "news" ? "active" : ""
            }`}
            // disabled
          >
            <BsQrCode />
            کارت ورود به جلسه
            <span>(ارزیابی تکمیلی)</span>
          </button>
          <button
            onClick={() => showNotAvailableAlert("گزینش")}
            className={`disabled ${
              selectedComponent === "selection" ? "active" : ""
            }`}
            // disabled
          >
            <FaCheckCircle />
            گزینش
          </button>
        </div>
      </div>
    </>
  );
};

export default ProfileSideBar;
