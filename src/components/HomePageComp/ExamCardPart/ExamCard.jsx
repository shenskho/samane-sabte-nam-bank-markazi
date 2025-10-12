import React, { useCallback, useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { useAuth } from "../../../AuthContext";
import { Link } from "react-router-dom";
import { api } from "../../../apiService";
import "./ExamCard.scss";
import CardListSkeleton from "./CardListSkeleton";

const ExamCard = () => {
  const { user } = useAuth();
  const [examStatuses, setExamStatuses] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [statusResponse, examResponse] = await Promise.all([
        api.get("/examstatus/examstatuses", {
          headers: {
            DEBUG: true,
          },
        }),
       localStorage.getItem("RayanToken") !==null ?
        api.get("/exam/exams", {
          headers: {
            DEBUG: true,
            UI: true,
             Authorization: localStorage.getItem("RayanToken"),
            
          },
        }) :  api.get("/exam/exams", {
          headers: {
            DEBUG: true,
            UI: true,
  
          },
        }),
      ]);
      

      const examStatusesData = statusResponse.data?.Result || [];
      const examsData = examResponse.data?.Result || [];

      const examStatusMap = examStatusesData.reduce((acc, status) => {
        acc[status.ExamStatusId] = status;
        return acc;
      }, {});

      const enrichedExams = examsData.map((exam) => ({
        ...exam,
        ExamStatusRef: examStatusMap[exam.ExamStatusRef.ExamStatusId] || {
          ExamStatusName: "نامشخص",
        },
      }));

      // ذخیره در localStorage برای کش کردن
      // localStorage.setItem("examStatuses", JSON.stringify(examStatusesData));
      // localStorage.setItem("exams", JSON.stringify(enrichedExams));

      setExamStatuses(examStatusesData);
      setExams(enrichedExams);
      setLoading(false);
    } catch (err) {
      console.error("خطا در دریافت داده‌ها:", err);
      setError("خطا در دریافت داده‌های آزمون‌ها!");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <CardListSkeleton />;
  if (error) return <div className="examCard-Container">خطا: {error}</div>;

  //     بر اساس تعداد آزمون‌ها
  const getSlidesPerView = () => {
    if (exams.length === 2) return 2; // برای ۲ آزمون
    return 3; // برای ۳ آزمون یا بیشتر
  };

  return (
    <div className="examCard-Container">
      {exams?.length > 0 ? (
        <>
          {exams.length === 1 ? (
            // حالت تک آزمون: رندر یک کارت تمام‌عرض
            <div className="examCards-swiper single-exam">
              <div className="examCardTop">
                <div className="examCard-Title">
                  <h2 className="examCard-Title-H">{exams[0].ExamName}</h2>
                </div>
              </div>
              <div className="examCard-details">
                <p className="examCard-Status detail">
                  وضعیت آزمون:{" "}
                  <span>{exams[0].ExamStatusRef.ExamStatusName}</span>
                </p>
              </div>
              <div className="examCard-Footer">
                {!user && (
                  <Link to="/signUpForm" key="signup">
                    <button className="btn1">ثبت‌نام</button>
                  </Link>
                )}
                <Link
                  to={`/examInfo/${exams[0].ExamId}`}
                  key={`examInfo-${exams[0].ExamId}`}
                >
                  <button className="btn3">مشاهده آزمون</button>
                </Link>
              </div>
            </div>
          ) : (
            // حالت چند آزمون
            <Swiper
              slidesPerView={getSlidesPerView()}
              spaceBetween={exams.length === 2 ? 15 : 8}
              loop={exams.length > 2}
              navigation={true}
              loopAdditionalSlides={exams.length}
              modules={[Navigation]}
              className="examSwiper"
              breakpoints={{
                1025: {
                  slidesPerView: getSlidesPerView(),
                  spaceBetween: exams.length === 2 ? 15 : 10,
                },
                900: {
                  slidesPerView: exams.length === 2 ? 2 : 2,
                  spaceBetween: 5,
                },
                426: { slidesPerView: 1, spaceBetween: 10 },
                0: { slidesPerView: 1, spaceBetween: 5 },
              }}
            >
              {exams.map((examCard) => (
                <SwiperSlide key={examCard.ExamId}>
                  <div
                    className={`examCards-swiper ${
                      exams.length === 2 ? "two-exams" : ""
                    }`}
                  >
                    <div className="examCardTop">
                      <div className="examCard-Title">
                        <h2 className="examCard-Title-H">
                          {examCard.ExamName}
                        </h2>
                      </div>
                    </div>
                    <div className="examCard-details">
                      <p className="examCard-Status detail">
                        وضعیت آزمون:{" "}
                        <span>{examCard.ExamStatusRef.ExamStatusName}</span>
                      </p>
                    </div>
                    <div className="examCard-Footer">
                      {!user && (
                        <Link to="/signUpForm" key="signup">
                          <button className="btn1">ثبت‌نام</button>
                        </Link>
                      )}
                      <Link
                        to={`/examInfo/${examCard.ExamId}`}
                        key={`examInfo-${examCard.ExamId}`}
                      >
                        <button className="btn3">مشاهده آزمون</button>
                      </Link>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </>
      ) : (
        <p className="no-data-text">هیچ آزمونی یافت نشد.</p>
      )}
    </div>
  );
};

export default ExamCard;
