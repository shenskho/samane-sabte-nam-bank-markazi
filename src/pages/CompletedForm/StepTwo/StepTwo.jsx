import React, { useState, useEffect } from "react";
import "./StepTwo.scss";
import { useEducationData } from "./useEducationData";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { api } from "../../../apiService";

const StepTwo = ({ onNext, onPrevious }) => {
  const [formData, setFormData] = useState({
    studentType: "",
    major: "",
    gpa: "",
    uniKind: "",
    universityName: "",
    graduationDate: "",
    degree: "",
  });

  const [isEditable, setIsEditable] = useState(false);
  const [errors, setErrors] = useState({});
  const { degrees, universityTypes, fields, loading, error } =
    useEducationData();
  const [loadingApi, setLoadingApi] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingApi(true);
      try {
        const applicantId = localStorage.getItem("Apllicant");
        if (!applicantId) return;
        const response = await api.get(`applicant/${applicantId}`, {
          headers: { DEBUG: true, UI: true },
        });
        if (response.data?.Status === 200) {
          const edu = response.data.Result.ApplicantEduacationalRef;
          setFormData({
            studentType:
              edu?.EducationalFieldRef?.FieldGradeRef?.GradeTitle || "",
            major:
              edu?.EducationalFieldRef?.FieldTitleFieldDetailRef
                ?.fielddetailTitle || "",
            gpa: edu?.EducationalAverage || "",
            uniKind:
              edu?.EducationalUniversityRef?.UniversityTypeId,
            universityName: edu?.EducationalUniversity || "",
            graduationDate: edu?.EducationalGraduatedDate || "",
            degree: edu?.EducationalDegreeImage || "",
          });
        }
      } catch (err) {
        console.error(
          "Error fetching applicant education data in StepTwo:",
          err
        );
      } finally {
        setLoadingApi(false);
      }
    };
    fetchData();
  }, []);

  const validateForm = (name, value) => {
    let newErrors = { ...errors };
    const today = new Date();

    if (name === "studentType" && !value) {
      newErrors[name] = "مقطع تحصیلی را انتخاب کنید";
    } else if (name === "studentType") {
      delete newErrors[name];
    }

    if (name === "major" && !value) {
      newErrors[name] = "تحصیلی و گرایش را انتخاب کنید";
    } else if (name === "major") {
      delete newErrors[name];
    }

    if (name === "uniKind" && !value) {
      newErrors[name] = "نوع دانشگاه محل تحصیل را انتخاب کنید";
    } else if (name === "uniKind") {
      delete newErrors[name];
    }

    if (name === "graduationDate" && value) {
      const gradDate = new Date(value.replace(/\//g, "-"));
      if (gradDate > today) {
        newErrors[name] = "تاریخ فارغ‌التحصیلی نمی‌تواند در آینده باشد";
      } else {
        delete newErrors[name];
      }
    } else if (name === "graduationDate") {
      newErrors[name] = "تاریخ فارغ‌التحصیلی را انتخاب کنید";
    }

    if (name === "gpa" && value) {
      const gpaValue = parseFloat(value);
      if (isNaN(gpaValue) || gpaValue < 0 || gpaValue > 20) {
        newErrors[name] = "معدل باید بین 0 و 20 باشد";
      } else {
        delete newErrors[name];
      }
    } else if (name === "gpa") {
      newErrors[name] = "معدل را وارد کنید";
    }

    if (name === "degree" && !value) {
      newErrors[name] = "تصویر مدرک تحصیلی الزامی است";
    } else if (name === "degree") {
      const validFormats = ["image/jpeg", "image/png", "image/jpg"];
      if (value instanceof File && !validFormats.includes(value.type)) {
        newErrors[name] = "فقط فرمت‌های JPEG و PNG مجاز هستند";
      } else {
        delete newErrors[name];
      }
    }

    if (name === "universityName" && !value) {
      newErrors[name] = "نام دانشگاه محل تحصیل را وارد کنید";
    } else if (name === "universityName") {
      delete newErrors[name];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    if (isEditable) validateForm(name, value);
  };

  const handleDateChange = (date) => {
    const formattedDate = date ? date.format("YYYY/MM/DD") : "";
    setFormData((prevData) => ({
      ...prevData,
      graduationDate: formattedDate,
    }));
    if (isEditable) validateForm("graduationDate", formattedDate);
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setFormData((prevData) => ({
        ...prevData,
        [fieldName]: file,
      }));
      if (isEditable) validateForm(fieldName, file);
    }
  };

  const handleNext = (e) => {
    e.preventDefault();
    let newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateForm(key, formData[key]) ? null : errors[key];
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      localStorage.setItem("stepTwoData", JSON.stringify(formData));
      if (onNext) onNext();
    }
  };

  const handlePrevious = (e) => {
    e.preventDefault();
    localStorage.setItem("stepTwoData", JSON.stringify(formData));
    if (onPrevious) onPrevious();
  };

  const toggleEdit = () => {
    if (isEditable) {
      localStorage.setItem("stepTwoData", JSON.stringify(formData));
    }
    setIsEditable(!isEditable);
  };

  useEffect(() => {
    if (!localStorage.getItem("stepTwoData")) {
      localStorage.setItem("stepTwoData", JSON.stringify(formData));
    }
  }, []);

  return (
    <div className="step2-container">
      <form className="formTwo" onSubmit={handleNext}>
        {loading || loadingApi ? (
          <div>در حال بارگذاری...</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          <>
            <div className="step2-form-group">
              <label>مقطع تحصیلی:</label>
              {isEditable ? (
                <select
                  name="studentType"
                  value={formData.studentType}
                  onChange={handleChange}
                >
                  <option value="">انتخاب کنید</option>
                  {degrees.map((degree) => (
                    <option key={degree.GradeId} value={degree.GradeTitle}>
                      {degree.GradeTitle}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="studentType"
                  value={formData.studentType}
                  onChange={handleChange}
                  readOnly
                  placeholder="مقطع تحصیلی خود را وارد کنید"
                />
              )}
              {errors.studentType && (
                <small className="error">{errors.studentType}</small>
              )}
            </div>

            <div className="step2-form-group">
              <label>تحصیلی و گرایش:</label>
              {isEditable ? (
                <select
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                >
                  <option value="">انتخاب کنید</option>
                  {fields.map((field) => (
                    <option
                      key={field.FieldId}
                      value={field.FieldTitleFieldDetailRef.fielddetailTitle}
                    >
                      {field.FieldTitleFieldDetailRef.fielddetailTitle}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                  readOnly
                  placeholder="تحصیلی و گرایش خود را وارد کنید"
                />
              )}
              {errors.major && <small className="error">{errors.major}</small>}
            </div>

            <div className="step2-form-group">
              <label>نوع دانشگاه محل تحصیل:</label>
              {isEditable ? (
                <select
                  name="uniKind"
                  value={formData.uniKind}
                  onChange={handleChange}
                >
                  <option value="">انتخاب کنید</option>
                  {universityTypes.map((type) => (
                    <option
                      key={type.UniversityTypeId}
                      value={type.UniversityTypeName}
                    >
                      {type.UniversityTypeName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="uniKind"
                  value={formData.uniKind}
                  onChange={handleChange}
                  readOnly
                  placeholder="نوع دانشگاه محل تحصیل خود را وارد کنید"
                />
              )}
              {errors.uniKind && (
                <small className="error">{errors.uniKind}</small>
              )}
            </div>

            <div className="step2-form-group">
              <label>نام دانشگاه محل تحصیل:</label>
              <input
                type="text"
                name="universityName"
                value={formData.universityName}
                onChange={handleChange}
                readOnly={!isEditable}
                placeholder="نام دانشگاه محل تحصیل خود را وارد کنید"
              />
              {errors.universityName && (
                <small className="error">{errors.universityName}</small>
              )}
            </div>

            <div className="step2-form-group">
              <label>تاریخ فارغ‌التحصیلی:</label>
              {isEditable ? (
                <DatePicker
                  style={{ width: "100%" }}
                  id="graduationDate"
                  name="graduationDate"
                  calendar={persian}
                  locale={persian_fa}
                  value={formData.graduationDate}
                  onChange={handleDateChange}
                  placeholder="تاریخ فارغ‌التحصیلی را انتخاب کنید"
                  format="YYYY/MM/DD"
                />
              ) : (
                <input
                  type="text"
                  name="graduationDate"
                  value={formData.graduationDate}
                  onChange={handleChange}
                  readOnly
                  placeholder="تاریخ فارغ‌التحصیلی (مثال: 1402/06/31)"
                />
              )}
              {errors.graduationDate && (
                <small className="error">{errors.graduationDate}</small>
              )}
            </div>

            <div className="step2-form-group">
              <label>معدل:</label>
              <input
                type="text"
                name="gpa"
                value={formData.gpa}
                onChange={handleChange}
                readOnly={!isEditable}
                placeholder="معدل خود را وارد کنید"
              />
              {errors.gpa && <small className="error">{errors.gpa}</small>}
            </div>

            <div className="step2-form-group">
              <label>تصویر مدرک تحصیلی:</label>
              <div className="step2-file-preview">
                {formData.degree && (
                  <img src={formData.degree} alt="مدرک تحصیلی" />
                )}
                {isEditable && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "degree")}
                  />
                )}
                {errors.degree && (
                  <small className="error">{errors.degree}</small>
                )}
              </div>
            </div>

            <div className="step2-form-actions">
              <button
                type="button"
                className="step2-prev-button"
                onClick={handlePrevious}
              >
                مرحله قبل
              </button>
              <button
                type="submit"
                className="step2-next-button"
                disabled={Object.keys(errors).length > 0}
              >
                مرحله بعد
              </button>
              <button
                type="button"
                className="step2-edit-button"
                onClick={toggleEdit}
              >
                {isEditable ? "ذخیره" : "ویرایش"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default StepTwo;
