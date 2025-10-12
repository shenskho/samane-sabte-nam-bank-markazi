import React from "react";
import "./EmploymentTestsComp.scss";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../AuthContext";
import ExamCardSkeleton from "../../pages/EmploymentTests/ExamCardSkeleton";

const EmploymentTestsComp = ({ examData, title }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="active-exams-sj">
      <div className="active-exams-header-sj">{title}</div>
      {examData.length > 0 ? (
        <div className="exams-grid-sj">
          {examData.map((exam) => (
            <div key={exam.ExamId} className="exam-card-sj">
              <div className="exam-title-sj">{exam.ExamName}</div>
              <div className="exam-deadline-sj">
                تاریخ برگزاری آزمون: {exam.ExamDate}
              </div>
              <div className="examCard-Footer">
                {!user && (
                  <Link to="/signUpForm" key="signup">
                    <button className="btn1">ثبت‌نام</button>
                  </Link>
                )}
                <Link
                  to={`/examInfo/${exam.ExamId}`}
                  key={`examInfo-${exam.ExamId}`}
                  state={exam.ExamId}
                >
                  <button className="btn3">مشاهده آزمون</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-exams-message">
          در حال حاضر آزمونی با وضعیت "{title}" وجود ندارد.
        </div>
      )}
    </div>
  );
};

export default EmploymentTestsComp;
