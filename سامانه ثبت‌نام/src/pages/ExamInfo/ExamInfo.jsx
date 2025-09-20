import React, { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import moment from "moment-jalaali";
import introJs from "intro.js";
import "intro.js/introjs.css";
import { RiQuestionFill } from "react-icons/ri";

import ExamInfoComponent from "../../components/ExamInfoComp/ExamInfoComponent";
import { IoMdHome } from "react-icons/io";
import NavbarTop from "../../components/HomePageComp/NavbarTop/NavbarTop";
import Countdown from "../../components/ExamInfoComp/CountDown/CountDown";
import ExamInfoCard from "../../components/ExamInfoComp/ExamInfoCard/ExamInfoCard";
import { useAuth } from "../../AuthContext";
import "./ExamInfo.scss";
import ExamInfoSkeleton from "./ExamInfoSkeleton";
import { api } from "../../apiService";
import Swal from "sweetalert2";

const ExamInfo = () => {
  const { user, logout } = useAuth();
  const { id } = useParams();
  console.log(id);
  // const { token, fetchToken } = useAuth();
  const [examData, setExamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [booklets, SetBooklets] = useState();
  const [preregister, SetPreRegister] = useState([]);
  const toPersianDigits = (num) => {
    return num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resoponse = await api.get(`booklet/booklets`, {
          headers: { DEBUG: true, UI: true },
        });

        if (resoponse.data?.Status === 200) {
          console.log(resoponse.data.Result);
          SetBooklets(resoponse.data.Result);

          const prereg =
            localStorage.getItem("RayanToken") !== null
              ? await api.get("preregister/preregisters", {
                  headers: {
                    DEBUG: true,
                    UI: true,
                    Authorization: localStorage.getItem("RayanToken"),
                  },
                })
              : await api.get("preregister/preregisters", {
                  headers: {
                    DEBUG: true,
                    UI: true,
                  },
                });

          if (prereg.data?.Status === 200) {
            console.log(prereg.data?.Result);
            SetPreRegister(prereg.data?.Result);
          }
        }
      } catch (error) {
        console.log(error);
        //       if (error?.status === 403) {
        //   const payment = await api.post("auth/logout", {
        //     headers: {
        //       Authorization: localStorage.getItem("RayanToken"),
        //     },
        //   });
        //   if (payment.status === 200) {
        //     Swal.fire({
        //       title: "نشست شما در سامانه به پایان رسیده است",
        //       text: "لطفا دوباره وارد شوید",
        //       icon: "warning",
        //       showCancelButton: false,
        //       confirmButtonText: "ورود",

        //     }).then((result) => {
        //       if (result.isConfirmed) {
        //         logout();
        //         window.location.reload();
        //       }

        //     });
        //   }
        // }
      }
    };

    fetchData();
  }, []);
  const fetchExamInfo = useCallback(async () => {
    // const storedToken = localStorage.getItem("RayanToken");

    // if (!storedToken) {
    //   setError("توکن یافت نشد. لطفاً دوباره وارد شوید.");
    //   setLoading(false);
    //   return;
    // }
    if (localStorage.getItem("RayanToken") === null) {
      try {
        const response = await api.get(`/exam/${id}`, {
          headers: {
            DEBUG: true,
            UI: true,
            // NOCACHE: true,
          },
        });
        if (response.data.Status === 200) {
          const selectedExam = response.data?.Result;

          if (!selectedExam) {
            setError("آزمون موردنظر یافت نشد.");
          } else {
            setExamData(selectedExam);
          }
        }
      } catch (err) {
        console.error("خطا در دریافت اطلاعات آزمون:", err);
        setError("خطا در دریافت اطلاعات آزمون!");
      } finally {
        setLoading(false);
      }
    } else {
      try {
        const response = await api.get(`/exam/${id}`, {
          headers: {
            DEBUG: true,
            UI: true,
            Authorization: localStorage.getItem("RayanToken"),
            // NOCACHE: true,
          },
        });

        if (response.data.Status === 200) {
          const selectedExam = response.data?.Result;
          if (!selectedExam) {
            setError("آزمون موردنظر یافت نشد.");
          } else {
            setExamData(selectedExam);
          }
        }
      } catch (err) {
        if (err?.status === 403) {
          const payment = await api.post("auth/logout", {
            headers: {
              Authorization: localStorage.getItem("RayanToken"),
            },
          });
          if (payment.status === 200) {
            Swal.fire({
              title: "نشست شما در سامانه به پایان رسیده است",
              text: "لطفا دوباره وارد شوید",
              icon: "warning",
              showCancelButton: false,
              confirmButtonText: "ورود",
            }).then((result) => {
              if (result.isConfirmed) {
                logout();
                window.location.reload();
              } else {
                logout();
                window.location.reload();
              }
            });
          }
        }
        console.error("خطا در دریافت اطلاعات آزمون:", err);
        setError("خطا در دریافت اطلاعات آزمون!");
      } finally {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchExamInfo();
  }, [fetchExamInfo]);

  useEffect(() => {
    if (examData) {
      const hasSeenTutorial = localStorage.getItem("hasSeenExamTutorial");

      if (!hasSeenTutorial && window.innerWidth > 728) {
        setTimeout(() => {
          const registrationBtn = document.querySelector("#RegistrationBtn");
          if (registrationBtn) {
            registrationBtn.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });

            const rect = registrationBtn.getBoundingClientRect();
            if (rect.top >= 0 && rect.left >= 0) {
              startTutorial();
              localStorage.setItem("hasSeenExamTutorial", "true");
            } else {
              console.log("موقعیت #RegistrationBtn قابل محاسبه نیست");
              setTimeout(() => {
                startTutorial();
                localStorage.setItem("hasSeenExamTutorial", "true");
              }, 300);
            }
          } else {
            console.log("المان #RegistrationBtn هنوز رندر نشده است.");
          }
        }, 500);
      }
    }
  }, [examData]);

  const startTutorial = () => {
    if (window.innerWidth <= 728) {
      return;
    }

    const intro = introJs();
    const steps = [
      {
        element: "#RegistrationBtn",
        intro: "برای ثبت‌نام در آزمون، این دکمه را فشار دهید.",
        position: "bottom",
      },
      {
        element: "#ExamIntroduction",
        intro: "در این قسمت، توضیحات آزمون را مشاهده خواهید کرد.",
        position: "right",
      },
      {
        element: "#bookletBtn",
        intro: "برای دریافت دفترچه راهنما، این دکمه را کلیک کنید.",
        position: "left",
      },
      {
        element: "#announcementsBtn",
        intro: "اطلاعیه‌های مهم مربوط به آزمون را در این قسمت ببینید.",
        position: "top",
      },
      // {
      //   element: "#InfojobSearchBtn",
      //   intro: "در این قسمت می‌توانید اطلاعات شغل‌های مرتبط را جستجو کنید.",
      //   position: "left",
      // },
    ];

    const registrationBtn = document.getElementById("RegistrationBtn");
    if (!registrationBtn) {
      const registrationStepIndex = steps.findIndex(
        (step) => step.element === "#RegistrationBtn"
      );
      if (registrationStepIndex !== -1) {
        steps.splice(registrationStepIndex, 1);
      }
    }

    intro.setOptions({
      steps: steps,
      nextLabel: "متوجه شدم!",
      prevLabel: "قبلی",
      skipLabel: "",
      doneLabel: "متوجه شدم!",
      showProgress: false,
      showPrevButton: false,
      showBullets: false,
      disableInteraction: true,
      tooltipClass: "examTooltip-IntroJs",
      highlightClass: "examHighlight-IntroJs",
    });

    intro.start();
  };

  if (loading) return <ExamInfoSkeleton />;
  if (error) return <p className="error-text">{error}</p>;
  if (!examData) return <p>اطلاعاتی یافت نشد</p>;

  const formatPersianDate = (date) => {
    if (!date) return "نامشخص";
    const momentDate = moment(date, "jYYYY/jMM/jDD");
    if (!momentDate.isValid()) return "تاریخ نامعتبر";
    return toPersianDigits(momentDate.format("jYYYY/jMM/jDD"));
  };

  localStorage.setItem("ExamId", examData.ExamId);
  const startDate = moment(examData.ExamRegisterStartDate, "jYYYY/jMM/jDD");
  const endDate = moment(examData.ExamRegisterEndDate, "jYYYY/jMM/jDD");
  const cardIssueDate = moment(examData.ExamWithdrawCard, "jYYYY/jMM/jDD");
  const eventDate = moment(examData.ExamDate, "jYYYY/jMM/jDD");
  const formattedEndDate = endDate.format("jYYYY-jMM-jDD");

  return (
    <div className="examInfoContainer">
      <NavbarTop
        hideJobSearch={true}
        showTutorialBtn={true}
        startIntro={startTutorial}
        tutorialBtnClass="ExamInfo-tutorialBtn"
      />
      <Countdown
        registrationDeadline={endDate} 
        startDate={startDate}
        examData={examData}
      />

      <ExamInfoCard
        startDate={startDate}
        endDate={endDate}
        cardIssueDate={cardIssueDate}
        eventDate={eventDate}
        toPersianDigits={toPersianDigits}
        examName={examData.ExamName}
      />

      <ExamInfoComponent
        startDate={startDate}
        endDate={formattedEndDate}
        cardIssueDate={cardIssueDate}
        eventDate={eventDate}
        booklets={booklets}
        id={id}
        examData={examData}
        toPersianDigits={toPersianDigits}
        examName={examData.ExamName}
        examContent={examData.ExamContent}
      />
      <Link to="/">
        <button className="homeBtn" style={{ color: "#fff", fontSize: "20px" }}>
          {/* <IoMdHome /> */}
          خانه
        </button>{" "}
      </Link>
      {/* <Link to="/ExamInfoSkeleton">agdf</Link> */}
    </div>
  );
};

export default ExamInfo;
