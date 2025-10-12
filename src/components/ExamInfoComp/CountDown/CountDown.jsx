import React, { useState, useEffect } from "react";
import "./CountDown.scss";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../../AuthContext";
import Swal from "sweetalert2";
const Countdown = ({ registrationDeadline, startDate, examData }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toPersianNumbers = (num) => num.toLocaleString("fa-IR");
  const [timeLeft, setTimeLeft] = useState(null);

   const calculateTimeLeft = () => {
  //  const deadlineWithExtraDay = new Date(registrationDeadline).getTime() + (24 * 60 * 60 * 1000);
   const difference = registrationDeadline - new Date().getTime();
    if (difference > 0) {
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return null;
  };

  useEffect(() => {
    if (!registrationDeadline || !startDate) return;

    // فقط اگر زمان فعلی بین startDate و registrationDeadline باشد، تایمر را فعال کن
    const now = new Date();
    if (now >= new Date(startDate) && now <= new Date(registrationDeadline)) {
      setTimeLeft(calculateTimeLeft());
      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft());
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [registrationDeadline, startDate]);

  // بررسی وضعیت زمان
  const now = new Date();
  const isBeforeStart = startDate && now < new Date(startDate);
  const isAfterEnd =
    registrationDeadline && now > new Date(registrationDeadline);

  if (!registrationDeadline || !startDate) {
    return <div className="countdown">در انتظار دریافت تاریخ...</div>;
  }

  if (isBeforeStart) {
    return <div className="countdown">ثبت‌نام آغاز نشده است!</div>;
  }

  if (isAfterEnd || !timeLeft) {
    return <div className="countdown">مهلت ثبت‌نام به پایان رسیده است!</div>;
  }

  return (
    <div className="countdown">
      <h2>مهلت ثبت‌نام در آزمون:</h2>
      <div className="countdown-timer">
        <div className="countdown-item">
          <span className="countdown-value">
            {toPersianNumbers(timeLeft.days)}
          </span>
          <span className="countdown-label">روز</span>
        </div>
        <div className="countdown-item">
          <span className="countdown-value">
            {toPersianNumbers(timeLeft.hours)}
          </span>
          <span className="countdown-label">ساعت</span>
        </div>
        <div className="countdown-item">
          <span className="countdown-value">
            {toPersianNumbers(timeLeft.minutes)}
          </span>
          <span className="countdown-label">دقیقه</span>
        </div>
        <div className="countdown-item">
          <span className="countdown-value">
            {toPersianNumbers(timeLeft.seconds)}
          </span>
          <span className="countdown-label">ثانیه</span>
        </div>
      </div>
      {localStorage.getItem("RayanToken") !== null &&
      examData?.Registered === true ? (
        <>
          <h4> شما در این آزمون ثبت نام کرده اید</h4>
          <button className="examSignUpbtn" id="RegistrationBtn" onClick={() => navigate("/RegistrationPageEdit", {
                      state: { examId: examData.ExamId },
                    })}>ویرایش آزمون</button>
        </>
      ) : (
        <button
          className="examSignUpbtn"
          id="RegistrationBtn"
          onClick={() =>
            Swal.fire({
              title: "نکته مهم",
              text: "شما میتوانید در آزمون هایی ثبت نام نمایید که شرایط احراز مقطع - رشته آنها با اطلاعات تحصیلی شما یکسان باشد، قابل مشاهده نبودن  به دلیل عدم دارا بودن شرایط لازم است  ",
              icon: "warning",
              showCancelButton: false,
              confirmButtonText: "مورد تایید اینجانب است",
              cancelButtonText: " ",
            }).then((result) => {
              if (result.isConfirmed) {
                user
                  ? navigate("/RegistrationPage", {
                      state: { examId: examData.ExamId },
                    })
                  : Swal.fire({
                      title: "",
                      text: "برای ثبت نام در آزمون ابتدا، باید حساب کاربری ایجاد کنید یا وارد اکانت خود شوید ",
                      icon: "warning",
                      showCancelButton: false,
                      confirmButtonText: "ادامه",
                    }).then((result) => {
                      if (result.isConfirmed) {
                        navigate("/logIn");
                      }
                    });
              }
              // isHandlingBackRef.current = false;
            })
          }
        >
          ثبت‌ نام
        </button>
      )}
    </div>
  );
};

export default Countdown;
