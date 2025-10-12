import React, { useCallback, useState, useEffect } from "react";
import "./EmploymentTests.scss";
import { IoMdHome } from "react-icons/io";
import { Link } from "react-router-dom";
import { api } from "../../apiService";
import EmploymentTestsComp from "../../components/EmploymentTestsComp/EmploymentTestsComp";
import EmploymentTestsIcons from "../../components/EmploymentTestsComp/EmploymentTestsIcons/EmploymentTestsIcons";
import NavbarTop from "../../components/HomePageComp/NavbarTop/NavbarTop";
import EmploymentTestsBanner from "../../components/EmploymentTestsComp/EmploymentTestsBanner/EmploymentTestsBanner";
import ExamCardSkeleton from "./ExamCardSkeleton";

const EmploymentTests = () => {
  const [examStatuses, setExamStatuses] = useState({});
  const [examCards, setExamCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fetching, setFetching] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setFetching(true);
      setLoading(true);
      const [statusResponse, examResponse] = await Promise.all([
        api.get("/examstatus/examstatuses", {
          headers: {
            UI: true,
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
        }):  
        api.get("/exam/exams", {
          headers: {
            DEBUG: true,
            UI: true,
  
          },
        }),
      ]);

      const examStatusesData = statusResponse.data?.Result || [];
      const examsData = examResponse.data?.Result || [];

      const examStatusMap = examStatusesData.reduce((acc, status) => {
        acc[status.ExamStatusId] = status.ExamStatusName || "نامشخص";
        return acc;
      }, {});
      console.log("asdasd", examsData);
      const enrichedExams = examsData.map((exam) => ({
        ...exam,
        examStatusRef: Number(exam.ExamStatusRef),
        examStatusName: examStatusMap[exam.ExamStatusRef] || "نامشخص",
      }));
      console.log("asdasdaaa", enrichedExams);

      setExamStatuses(examStatusMap);
      setExamCards(enrichedExams);
      setLoading(false);
      setFetching(false);
    } catch (err) {
      console.error("خطا در دریافت داده‌ها:", err);
      setError("خطا در دریافت داده‌های آزمون‌ها!");
      setLoading(false);
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // اسکرول به بالای صفحه هنگام لود
    window.scrollTo(0, 0);
  }, [fetchData]);

  const getFilteredExams = (statusTitle) => {
    if (!examStatuses || !examCards) return [];
    const statusId = Object.keys(examStatuses).find(
      (key) => examStatuses[key] === statusTitle
    );


    return examCards.filter(
      (exam) => exam.ExamStatusRef?.ExamStatusId == statusId
    );
  };

  if (error) {
    console.log("Error occurred:", error);
    return (
      <div className="EmploymentTests">خطا در دریافت اطلاعات: {error}</div>
    );
  }

  return (
    <div className="EmploymentTests">
      <NavbarTop hideJobSearch={true} />
      <div className="EmploymentTestsBanner">
        <EmploymentTestsBanner />
      </div>
      <div className="EmploymentTestsIcons">
        <EmploymentTestsIcons />
      </div>
      {fetching && <ExamCardSkeleton />}

      <div id="InProgress" className="EmploymentTestsComp">
        {console.log("awdasdas", getFilteredExams("در انتظار"))}
        <EmploymentTestsComp
          examData={getFilteredExams("در انتظار")}
          title="در انتظار"
        />
      </div>
      <div id="Registering" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("درحال ثبت نام")}
          title="درحال ثبت نام"
        />
      </div>
      <div id="EndOfRegistering" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("پایان ثبت نام")}
          title="پایان ثبت نام"
        />
      </div>
      <div id="ExamCard" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("دریافت کارت ورود به جلسه")}
          title="دریافت کارت ورود به جلسه"
        />
      </div>
      <div id="Held" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("آزمون کتبی برگزار شده")}
          title="آزمون کتبی برگزار شده"
        />
      </div>
      <div id="UnderReview" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("در حال بررسی")}
          title="در حال بررسی"
        />
      </div>
      <div id="Announcing" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("اعلام نتایج آزمون کتبی")}
          title="اعلام نتایج آزمون کتبی"
        />
      </div>
      <div id="Filter" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("ارزیابی تکمیلی")}
          title="ارزیابی تکمیلی"
        />
      </div>
      <div id="Selection" className="EmploymentTestsComp">
        <EmploymentTestsComp
          examData={getFilteredExams("گزینش")}
          title="گزینش"
        />
      </div>
      <div id="Expired" className="EmploymentTestsComp expiredExams">
        <EmploymentTestsComp
          examData={getFilteredExams("پایان آزمون")}
          title="پایان آزمون"
        />
      </div>
      <Link to="/">
        <button className="homeBtn" style={{ color: "#fff", fontSize: "20px" }}>
          خانه
        </button>
      </Link>
    </div>
  );
};

export default EmploymentTests;
