import { useEffect, useState } from "react";
import "./ExamInfoComponent.scss";
// import { examSections } from "./examInfoData";
import ExamForm from "../HomePageComp/ExamForm/ExamForm";
// import { Link } from "react-router";
import { useAuth } from "../../AuthContext";
// import NotificationList from "../../pages/NotificationList/NotificationList";
import { api } from "../../apiService";
import { Button } from "bootstrap";
// const notifications = [
//   {
//     date: "1402-11-17",
//     timeAgo: "5 ماه پیش",
//     title: "اصلاحیه دفترچه راهنمای آزمون منتشر شد.",
//     isImportant: true,
//     downloadLink: "/assets/pdfs/medu_notifications_1.pdf",
//   },
//   {
//     date: "1402-11-17",
//     timeAgo: "5 ماه پیش",
//     title: "دفترچه راهنمای آزمون منتشر شد.",
//     isImportant: false,
//     downloadLink: "/assets/pdfs/medu_notifications_1.pdf",
//   },
//   {
//     date: "1403-06-19",
//     timeAgo: "6 ماه پیش",
//     title: "ظرفیت درخواستی آزمون اعلام شد.",
//     isImportant: false,
//     downloadLink: null,
//   },
// ];

const ExamInfoComponent = ({
  id,
  startDate,
  examContent,
  endDate,
  cardIssueDate,
  eventDate,
  booklets,
  toPersianDigits,
  examData,
  examName,
}) => {
  localStorage.setItem("ExamId", examData.ExamId);
  const [activeSection, setActiveSection] = useState("introduction");

  return (
    <div className="exam-info-sj">
      <nav className="exam-info-nav-sj">
        <button
          onClick={() => setActiveSection("introduction")}
          className={
            activeSection === "introduction" ? "exam-InfoTab-Active" : ""
          }
          id="ExamIntroduction"
        >
          معرفی آزمون
        </button>
        <button
          onClick={() => setActiveSection("booklet")}
          className={activeSection === "booklet" ? "exam-InfoTab-Active" : ""}
          id="bookletBtn"
        >
          دفترچه
        </button>
        <button
          onClick={() => setActiveSection("announcements")}
          className={
            activeSection === "announcements" ? "exam-InfoTab-Active" : ""
          }
          id="announcementsBtn"
        >
          اطلاعیه‌ها
        </button>
        {/* <button
          onClick={() => setActiveSection("jobs")}
          className={activeSection === "jobs" ? "exam-InfoTab-Active" : ""}
          id="InfojobSearchBtn"
        >
          جست و جوی مشاغل
        </button> */}
      </nav>

      {activeSection === "introduction" && (
        <section id="introduction" className="exam-section-sj">
          <h2>معرفی آزمون</h2>
          {activeSection === "introduction" && (
            <section id="introduction" className="exam-section-sj">
              {/* <h2>معرفی آزمون</h2> */}
              {examContent}
              {/* {examSections.map((item, index) => (
                <div key={index} className="introduction-item">
                  <p className="date">{item.date}</p>
                  <h3 className="title">{item.title}</h3>
                  <p className="description">{item.description}</p>
                </div>
              ))} */}
            </section>
          )}
        </section>
      )}

      {activeSection === "booklet" && (
        <section id="booklet" className="exam-section-sj">
          <h2>دفترچه</h2>
          {booklets?.filter(
            (item) => item.BookletExamRef.ExamId === id && item.BookletFilesRef
          ).length > 0 ? (
            <button
              className="exam-doc-download"
              onClick={() =>
                window.open(
                  `https://api.iranrtc.com/api/file/user/${
                    booklets?.filter(
                      (item) =>
                        item.BookletExamRef.ExamId === id &&
                        item.BookletFilesRef
                    )[0]?.BookletFilesRef.UploadUniqueID
                  }`
                )
              }
            >
              دانلود دفترچه
            </button>
          ) : (
            <p>اطلاعات مربوط به دفترچه آزمون بار گزاری نشده است.</p>
          )}
        </section>
      )}

      {activeSection === "announcements" && (
        <section id="announcements" className="exam-section-sj">
          <h2>اطلاعیه‌ها</h2>
          {/* <NotificationList
            examName={examName}
            endDate={endDate}
            notifications={notifications}
          /> */}
          <ul>
            <li>
              <p>
                اصلاحات و اضافات دفترچه آزمون (مورخ : 23 مرداد 1404) :{" "}
                <a href="../assets/pdfs/Edit-1.pdf" target="_blank">
                  فایل اصلاحیه شماره 1
                </a>
              </p>
            </li>

            <li>
              <p>
                اطلاعیه صدور کارت ورود به جلسه آزمون استخدامی بانک مرکزی جمهوری
                اسلامی ایران (مورخ : 22 شهریور 1404) :
              </p>
              <p>
                کارت ورود به جلسه آزمون استخدامی بانک مرکزی جمهوری اسلامی از روز
                شنبه ۲۲ شهریور ماه قابل دریافت می‌باشد.
              </p>
              <p>
                داوطلبان گرامی می‌توانند، با مراجعه به پرتال این مرکز نسبت به
                دریافت راهنمای حوزه‌های امتحانی در تهران و سایر استان‌ها از طریق
                لینک <a href="https://www.smtc.ac.ir">https://www.smtc.ac.ir</a>{" "}
                اقدام کنند.
              </p>
              <p>
                *داوطلبان توجه داشته باشند، چنانچه در بندها و اطلاعات مندرج در
                کارت ورود به جلسه مغایرتی وجود دارد، می‌توانند از طریق باجه رفع
                نقص الکترونیکی در حساب کاربری، از روز یکشنبه ۲۳ شهریور ماه نسبت
                به اصلاح آن اقدام و کارت ورود به جلسه جدید دریافت نمایند.*
              </p>
              <p>
                یادآوری می‌شود، آزمون بانک مرکزی در روز جمعه ۲۸ شهریورماه برگزار
                خواهد شد، همراه داشتن کارت ورود به جلسه و کارت شناسایی معتبر در
                روز برگزاری آزمون الزامی است.
              </p>
              <p>
                📢 اطلاعیه <br />
                قایل توجه شرکت کنندگان آزمون استخدامی بانک مرکزی به اطلاع
                می‌رساند:
                <br /> به منظور ارتقاء کیفیت برگزاری آزمون‌های استخدامی، رفع
                نواقص و مشکلات احتمالی که شما در این آزمون تجربه کرده‌اید و
                همچنین بهره‌گیری از دیدگاه‌ها و پیشنهادهای ارزشمندتان، فرم
                نظرسنجی ویژه داوطلبان طراحی شده است. خواهشمند است با تکمیل این
                فرم علاوه بر اعلام مشکلات مرتبط با آزمون، ما را در شناسایی نقاط
                ضعف و ارائه خدمات بهتر یاری فرمایید.
                <br /> 🔗 لینک فرم نظرسنجی:[کلیک کنید](
                <a href="https://smtc.ac.ir/CBRES" target="blank"> https://smtc.ac.ir/CBRES</a>
                ) <br />
                ‼️ اطلاعات شما محرمانه بوده و صرفاً برای بهبود کیفیت استفاده
                خواهد شد. از همکاری و همراهی شما صمیمانه سپاسگزاریم.
              </p>
              <p> «مرکز آموزش مدیریت دولتی-کمیته آزمون»</p>
            </li>
          </ul>
        </section>
      )}

      {/* {activeSection === "jobs" && (
        <section id="jobs" className="exam-section-sj">
          <h2>جست و جوی مشاغل</h2>
          <ExamForm />
        </section>
      )} */}
    </div>
  );
};

export default ExamInfoComponent;
