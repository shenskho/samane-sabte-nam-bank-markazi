import React, { useEffect, useState } from "react";
import { FaUser, FaGraduationCap, FaHome, FaBriefcase } from "react-icons/fa";
import "./ConfirmInfo.scss";
import { Link } from "react-router";
import { api } from "../../../apiService";

const ConfirmInfo = ({ onNext, handlePreviousStep }) => {
  const [isChecked, setIsChecked] = useState(false);
  const [content, SetContent] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resoponse = await api.get(
          `applicant/${localStorage.getItem("Apllicant")}`,
          {
            headers: { DEBUG: true, UI: true,
                Authorization: localStorage.getItem("RayanToken")
             },
           
          }
        );

        if (resoponse.data?.Status === 200) {
          console.log("asdasdasdasd", resoponse.data.Result);
          console.log(
            resoponse.data.Result.ApplicantProfileRef.ProfileGenderRef.GenderId
          );
          if (
            resoponse.data.Result.ApplicantProfileRef.ProfileGenderRef
              .GenderId === "1"
          ) {
            SetContent([
              {
                id: 1,
                title: "اطلاعات فردی",
                icon: <FaUser />,
                fields: {
                  نام: resoponse.data.Result.ApplicantProfileRef
                    .ProfileFirstName,
                  "نام خانوادگی":
                    resoponse.data.Result.ApplicantProfileRef.ProfileLastName,
                  "نام پدر":
                    resoponse.data.Result.ApplicantProfileRef.ProfileFatherName,
                  "کد ملی":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileNationalCode,
                  "شماره شناسنامه":
                    resoponse.data.Result.ApplicantProfileRef.ProfileIdNumber,
                  "تاریخ تولد":
                    resoponse.data.Result.ApplicantProfileRef.ProfileBirthDate,
                  دین: resoponse.data.Result.ApplicantProfileRef
                    .ProfileReligionRef.ReligionName,
                  "استان محل تولد":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileBirthCountyRef.GeographyName,
                  // "شهرستان محل تولد":resoponse.data.Result.ApplicantProfileRef.ProfileLastName,
                  "وضعیت تاهل":
                    resoponse.data.Result.ApplicantProfileRef.ProfileMarriageRef
                      .MarriageName,
                  "تعداد فرزندان":
                    resoponse.data.Result.ApplicantProfileRef.ProfileChildCount,
                  جنسیت:
                    resoponse.data.Result.ApplicantProfileRef.ProfileGenderRef
                      .GenderName,
                },
              },
              {
                id: 2,
                title: "اطلاعات تحصیلی",
                icon: <FaGraduationCap />,
                fields: {
                  "مقطع تحصیلی":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalFieldRef.FieldGradeRef.GradeTitle,
                  "تحصیلی و گرایش":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalFieldRef.FieldTitleFieldDetailRef
                      .fielddetailTitle,
                  "نوع دانشگاه محل تحصیل":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalUniversityRef?.UniversityTypeName,
                  "نام دانشگاه محل تحصیل":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalUniversity,
                  "تاریخ فارغ‌التحصیلی":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalGraduatedDate,
                  معدل: resoponse.data.Result.ApplicantEduacationalRef
                    .EducationalAverage,
                },
              },
              {
                id: 3,
                title: "اطلاعات محل سکونت",
                icon: <FaHome />,
                fields: {
                  "تلفن همراه":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileMobileNumber,
                  "کد پستی":
                    resoponse.data.Result.ApplicantContactRef.ContactPostalCode,
                  استان:
                    resoponse.data.Result.ApplicantContactRef
                      .ContactResidenceProvinceRef.GeographyName,
                  " شهر محل سکونت":
                    resoponse.data.Result.ApplicantContactRef
                      .ContactResidenceCountyRef.GeographyName,
                  آدرس: resoponse.data.Result.ApplicantContactRef
                    .ContactResidenceAddress,
                },
              },
              {
                id: 4,
                title: "سوابق",
                icon: <FaBriefcase />,
                fields: {
                  سهمیه:
                    resoponse.data.Result.ApplicantRecordRef?.RecordQuotaRef
                      .QuotaTitle,
                  // "وضعیت نظام وظیفه": resoponse.data.Result?.ApplicantRecordRef.RecordDutyStatusRef.DutyStatusName,
                  "میزان خدمت (ماه)":
                    resoponse.data.Result?.ApplicantRecordRef.RecordDutyMonthes,
                  "تاریخ پایان خدمت":
                    resoponse.data.Result?.ApplicantRecordRef.RecordDutyEndDate,
                },
              },
            ]);
          } else if (
            resoponse.data.Result.ApplicantProfileRef.ProfileGenderRef
              .GenderId === "2"
          ) {
            SetContent([
              {
                id: 1,
                title: "اطلاعات فردی",
                icon: <FaUser />,
                fields: {
                  نام: resoponse.data.Result.ApplicantProfileRef
                    .ProfileFirstName,
                  "نام خانوادگی":
                    resoponse.data.Result.ApplicantProfileRef.ProfileLastName,
                  "نام پدر":
                    resoponse.data.Result.ApplicantProfileRef.ProfileFatherName,
                  "کد ملی":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileNationalCode,
                  "شماره شناسنامه":
                    resoponse.data.Result.ApplicantProfileRef.ProfileIdNumber,
                  "تاریخ تولد":
                    resoponse.data.Result.ApplicantProfileRef.ProfileBirthDate,
                  دین: resoponse.data.Result.ApplicantProfileRef
                    .ProfileReligionRef.ReligionName,
                  "استان محل تولد":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileBirthCountyRef.GeographyName,
                  // "شهرستان محل تولد":resoponse.data.Result.ApplicantProfileRef.ProfileLastName,
                  "وضعیت تاهل":
                    resoponse.data.Result.ApplicantProfileRef.ProfileMarriageRef
                      .MarriageName,
                  "تعداد فرزندان":
                    resoponse.data.Result.ApplicantProfileRef.ProfileChildCount,
                  جنسیت:
                    resoponse.data.Result.ApplicantProfileRef.ProfileGenderRef
                      .GenderName,
                },
              },
              {
                id: 2,
                title: "اطلاعات تحصیلی",
                icon: <FaGraduationCap />,
                fields: {
                  "مقطع تحصیلی":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalFieldRef.FieldGradeRef.GradeTitle,
                  "تحصیلی و گرایش":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalFieldRef.FieldTitleFieldDetailRef
                      .fielddetailTitle,
                  "نوع دانشگاه محل تحصیل":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalUniversityRef?.UniversityTypeName,
                  "نام دانشگاه محل تحصیل":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalUniversity,
                  "تاریخ فارغ‌التحصیلی":
                    resoponse.data.Result.ApplicantEduacationalRef
                      .EducationalGraduatedDate,
                  معدل: resoponse.data.Result.ApplicantEduacationalRef
                    .EducationalAverage,
                },
              },
              {
                id: 3,
                title: "اطلاعات محل سکونت",
                icon: <FaHome />,
                fields: {
                  "تلفن همراه":
                    resoponse.data.Result.ApplicantProfileRef
                      .ProfileMobileNumber,
                  "کد پستی":
                    resoponse.data.Result.ApplicantContactRef.ContactPostalCode,
                  استان:
                    resoponse.data.Result.ApplicantContactRef
                      .ContactResidenceProvinceRef.GeographyName,
                  " شهر محل سکونت":
                    resoponse.data.Result.ApplicantContactRef
                      .ContactResidenceCountyRef.GeographyName,
                  آدرس: resoponse.data.Result.ApplicantContactRef
                    .ContactResidenceAddress,
                },
              },
            ]);
          }
        }
      } catch (err) {
        console.error("Error fetching education data:", err);
      } finally {
      }
    };
    fetchData();
  }, []);

  return (
    <div className="timeline-container">
      {content.map((section, index) => (
        <div
          key={section.id}
          className={`timeline-item ${
            index === content.length - 1 ? "last-item" : ""
          }`}
        >
          <div className="timelineTitlePart">
            <div className="icon-container">{section.icon}</div>
            <h3 className="section-title">{section.title}</h3>
          </div>
          <div className="ConfirmInfoForm-container">
            <div className="section-form">
              {Object.entries(section.fields).map(([label, value], i) => (
                <div key={i} className="form-group">
                  <span className="form-label">{label}:</span>
                  <span className="form-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <div className="edit-profile-link">
        <p style={{ color: "red" }}>
          هشدار: رسید ثبت‌نام و کارت ورود به جلسه شما با اطلاعات فوق صادر
          می‌گردد.
        </p>
        <p>
          چنانچه در اطلاعات فوق مغایرتی وجود دارد، با رفتن به{" "}
          <Link to="/profile">حساب کاربری</Link> خود آن را اصلاح کنید.
        </p>
      </div>
      <label className="infoConfirmed">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(e) => setIsChecked(e.target.checked)}
        />
        مشخصات فوق مورد تأیید است.
      </label>
      <div className="ConfirmInfoBtns">
        <button onClick={handlePreviousStep}>صفحه قبل</button>
        <button
          className={`submit-button ${!isChecked ? "disabled-button" : ""}`}
          disabled={!isChecked}
          onClick={onNext}
        >
          صفحه بعد
        </button>
      </div>
    </div>
  );
};

export default ConfirmInfo;
