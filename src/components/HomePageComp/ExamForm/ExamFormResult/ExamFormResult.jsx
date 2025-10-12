import React from "react";
import "./ExamFormResult.scss";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../AuthContext";

const exams = [
  {
    id: 1,
    name: "چهاردهمین",
    jobLoc: "البرز،کرج، حسابدار دولتی",
    num: "۱۰۲۴",
    date: "۱۴۰۴/05/01",
  }
 
];

const ExamFormResult = ({ setShowList }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleClose = () => {
    setShowList(false); // تغییر state والد برای بستن با انیمیشن
  };

  return (
    <div className="ResultExam-container">
      <div className="ResultExam-header">
        <div className="ResultExam-header-info">
          <span className="ResultExamHeaderInfo-name">نام آزمون:</span>
          <span className="ResultExamHeaderInfo-date">تاریخ آزمون</span>
          <span className="ResultExamHeaderInfo-jobLocCode">کد شغل محل</span>
          <span className="ResultExamHeaderInfo-jobLoc">شغل محل</span>
        </div>
        <button className="ResultExam-close-btn" onClick={handleClose}>
          بستن
        </button>
      </div>
      <div className="ResultExam-list">
        {exams.map((exam) => (
          <div key={exam.id} className="ResultExam-item">
            <span className="ResultExam-name">{exam.name}</span>
            <span className="ResultExam-date">{exam.date}</span>
            <span className="ResultExam-date">{exam.num}</span>
            <span className="ResultExam-jobLoc">{exam.jobLoc}</span>
            <div className="ResultExam-more">
              {user ? (
                <Link to={`/RegistrationPage?from=exam&examId=${exam.id}`}>
                  <button>ثبت نام</button>
                </Link>
              ) : (
                <Link to="/logIn">
                  <button>ورود به حساب کاربری</button>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExamFormResult;
