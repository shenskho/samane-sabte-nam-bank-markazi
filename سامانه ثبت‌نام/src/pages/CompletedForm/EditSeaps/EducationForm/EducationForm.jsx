import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import * as React from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import jalaali from "jalaali-js";
import "./EducationForm.scss";
import { useState, useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";
import { api, upload } from "../../../../apiService";
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import DateObject from "react-date-object";
import Select from "react-select";
import { useAuth } from "../../../../AuthContext";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
const schema = yup.object().shape({
  degree: yup.string().required("مقطع تحصیلی را انتخاب کنید"),
  fieldOfStudy: yup.string().required("تحصیلی و گرایش را وارد کنید"),
  universityType: yup.string().required("نوع دانشگاه محل تحصیل را انتخاب کنید"),
  universityName: yup
    .string()
    .required("نام دانشگاه محل تحصیل را وارد کنید")
    .matches(
      /^[\u0600-\u06FF\s]+$/,
      "نام دانشگاه محل تحصیل باید با حروف فارسی باشد"
    ),
  graduationDate: yup.date().required("تاریخ فارغ‌التحصیلی را انتخاب کنید"),
  gpa: yup
    .number()
    .typeError("معدل را وارد کنید")
    .min(0, "معدل نباید کمتر از 0 باشد")
    .max(20, "معدل نباید بیشتر از 20 باشد")
    .required("معدل را وارد کنید"),
});

const EducationForm = ({
  onNext,
  handlePreviousStep,
  updateFormData,
  savedData,
  setAllFormData,
  isEdit
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {} || {},
  });

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [graduationDatePickerValue, setGraduationDatePickerValue] =
    useState(null);
  const [degrees, setDegrees] = useState([]);
  const [universityTypes, setUniversityTypes] = useState([]);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadFileIds, setUploadFileIds] = useState(null);
  const selectedDegree = watch("degree");
  const selectedUniversityType = watch("universityType");
  const requiredFields = ["educationCertificate"];

  const [previews, setPreviews] = useState({
    educationCertificate: null,
  });

  const [errorsFile, setErrorsFile] = useState({
    educationCertificate: null,
  });

  const isNextEnabled = requiredFields.every(
    (field) => true  );

  const fieldNames = {
    educationCertificate: "تصویر آخرین مدرک تحصیلی",
  };
  const fileInputs = useRef({});

  const UploadFiles = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const fileResponse = await upload.post("/upload", formData);
      console.log("fileResponse:", fileResponse.data);
      if (fileResponse.data.Status === "success") {
        setUploadFileIds(fileResponse.data.insertedId);
      }
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const handleFileChange = (e, fileIdName) => {
    const { name, files } = e.target;
    if (files[0]) {
      const file = files[0];
      const validFormats = ["image/jpeg", "image/png", "image/jpg"];
      const maxSize = 2 * 1024 * 1024;

      if (!validFormats.includes(file.type)) {
        setErrorsFile((prev) => ({
          ...prev,
          [name]: "فرمت تصویر معتبر نیست (فقط jpeg, png, jpg)",
        }));
        return;
      }

      if (file.size > maxSize) {
        setErrorsFile((prev) => ({
          ...prev,
          [name]: "حجم تصویر نباید بیشتر از ۲ مگابایت باشد",
        }));
        return;
      }

      UploadFiles(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({ ...prev, [name]: reader.result }));
        setErrorsFile((prev) => ({ ...prev, [name]: null }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (name) => {
    setPreviews((prev) => ({ ...prev, [name]: null }));
    if (fileInputs.current[name]) {
      fileInputs.current[name].value = "";
    }
    setErrorsFile((prev) => ({
      ...prev,
      [name]: `بارگذاری ${fieldNames[name]} الزامی است`,
    }));
  };
  console.log("aasdasdasdasdf", savedData);
  useEffect(() => {
    if (savedData) {
      reset({
        degree: savedData.EducationalFieldRef?.FieldGradeRef?.GradeId || "",
        fieldOfStudy: savedData.EducationalFieldRef?.FieldId || "",
        universityType:
          savedData.EducationalUniversityRef.UniversityTypeId || "",
        universityName: savedData.EducationalUniversity || "",
        graduationDate: savedData.EducationalGraduatedDate
          ? new DateObject({
              date: toEnglishDigits(savedData.EducationalGraduatedDate), // اینجا تبدیل می‌کنیم,
              calendar: persian,
              locale: persian_fa,
            })
              .convert(gregorian)
              .toDate()
          : null,
        gpa: savedData.EducationalAverage || "",
      });

      // مقدار پیش‌فرض DatePicker را هم تنظیم کن
      if (savedData.EducationalGraduatedDate) {
        // مقدار تاریخ گرگوری رو به شی DateObject تبدیل می‌کنیم برای DatePicker
        const dateObj = new Date(savedData.EducationalGraduatedDate);
        setGraduationDatePickerValue(
          savedData.EducationalGraduatedDate
            ? new DateObject({
                date: toEnglishDigits(savedData.EducationalGraduatedDate), // اینجا تبدیل می‌کنیم,
                calendar: persian,
                format: "YYYY/MM/DD",
              })
            : null
        );
      }

      // اگر مدرک قبلاً آپلود شده
      if (savedData.EducationalLastDocumentRef?.UploadFilePath) {
        setUploadFileIds(savedData.EducationalLastDocumentRef.UploadID);
        setPreviews((prev) => ({
          ...prev,
          educationCertificate:
            savedData.EducationalLastDocumentRef.UploadUniqueID,
        }));
      }
    }
  }, [savedData, reset]);
  const toEnglishDigits = (str) => {
    return str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  };
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [degreeRes, uniTypeRes, fieldRes] = await Promise.all([
          api.get("/grade/grades", { headers: { DEBUG: true } }),
          api.get("/universitytype/universitytypes", {
            headers: { DEBUG: true },
          }),
          api.get("/field/fields", { headers: { DEBUG: true, UI: true } }),
        ]);
        if (degreeRes.data?.Status === 200) {
          setDegrees(degreeRes.data?.Result || []);
        }
        if (uniTypeRes.data?.Status === 200) {
          setUniversityTypes(uniTypeRes.data?.Result || []);
        }
        if (fieldRes.data?.Status === 200) {
          setFields(fieldRes.data?.Result || []);
        }
      } catch (err) {
        console.error("Error fetching education data:", err);
        setDegrees([]);
        setUniversityTypes([]);
        setFields([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getApplicantData = async () => {
    try {
      if (localStorage.getItem("RayanToken") !== null) {
        const response = await api.get(
          `/applicant/${localStorage.getItem("Apllicant")}`,
          {
            headers: {
              DEBUG: true,
              Authorization: localStorage.getItem("RayanToken"),
              UI: true,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.data.error && response.data.Status === 200) {
          setAllFormData(response.data.Result);
          console.log("PostData response:", response.data.Result);
          onNext();
        }
      } else {
        const response = await api.get(
          `/applicant/${localStorage.getItem("Apllicant")}`,
          {
            headers: {
              DEBUG: true,
              UI: true,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.data.error && response.data.Status === 200) {
          setAllFormData(response.data.Result);
          console.log("PostData response:", response.data.Result);
          onNext();
        }
      }
    } catch (error) {
      console.log(error);
      if (error?.status === 403) {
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
              navigate("/login");
            }else{
logout();
              navigate("/login");
            }
          });
        }
      }
    }
  };

  const PostData = async (data) => {
    console.log("asjdkajsd", uploadFileIds);
    try {
      const params = {
        EducationalId: savedData.EducationalId,
        EducationalFieldRef: data.fieldOfStudy,
        EducationalUniversityRef: data.universityType,
        EducationalUniversity: data.universityName,
        EducationalGraduatedDate: getRealDate(data.graduationDate),
        EducationalAverage: data.gpa,
        EducationalLastDocumentRef: uploadFileIds,
      };
      console.log("EducationForm params:", params);
      const response = await api.put(
        `/educational/${savedData.EducationalId}`,
        [params],
        {
          headers: {
            DEBUG: true,
            UI: true,
            "Content-Type": "application/json",
            Authorization: localStorage.getItem("RayanToken"),
          },
        }
      );

      console.log("EducationForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantEduacationalRef: response.data.Inserted_Id },
          "step2"
        );
        getApplicantData();
      } else if (response?.status === 403) {
        const payment = await api.post("auth/logout", {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
          },
        });
        if (payment.status === 200) {
          logout();
          window.location.reload();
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
            }else{
logout();
               window.location.reload();
            }
          });
        }
      }
      console.error("Error posting education data:", err);
    }
  };

  const getRealDate = (dateParam) => {
    return new DateObject({
      date: dateParam,
      calendar: persian,
      locale: persian_fa,
    }).format("YYYY/MM/DD");
  };

  const onSubmit = (data) => {
    console.log("EducationForm data:", data);
    updateFormData(data, "step2");
    PostData(data);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  // Options for react-select
  console.log("wwwww", fields);

  const fieldOptions =
    fields.filter((fitem) => fitem.FieldGradeRef.GradeId === watch().degree)
      .length > 0
      ? fields
          .filter((fitem) => fitem.FieldGradeRef.GradeId === watch().degree)
          .map((item) => ({
            value: item.FieldId,
            label: item.FieldTitleFieldDetailRef.fielddetailTitle,
          }))
      : [
          {
            value: "",
            label: "هیچ رشته‌ای برای این مقطع تعریف نشده",
            isDisabled: true,
          },
        ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="education-form-sj">
      <div className="formContent">
        <div className="form-group">
          <label>مقطع تحصیلی:</label>
          <select {...register("degree")}
        disabled={isEdit === false ? true : false}>
            <option value="">انتخاب کنید</option>

            {degrees?.map((degree) => (
              <option key={degree.GradeId} value={degree.GradeId}>
                {degree.GradeTitle}
              </option>
            ))}
          </select>
          {errors.degree && <span>{errors.degree.message}</span>}
        </div>
        <div className="form-group">
          <label>تحصیلی و گرایش:</label>
          {console.log("alksjdlakjsldkj",isEdit === false ? true : false)}
            {isEdit === false ?          <Select
            options={fieldOptions}
              isDisabled
            placeholder="جستجو..."
            onChange={(selectedOption) =>
              setValue(
                "fieldOfStudy",
                selectedOption ? selectedOption.value : "",
                {
                  shouldValidate: true,
                }
              )
            }
            value={fieldOptions.find(
              (option) => option.value === watch("fieldOfStudy")
            )}
            isSearchable
            noOptionsMessage={() => "رشته‌ای یافت نشد"}
          /> :          <Select
            options={fieldOptions}
              
            placeholder="جستجو..."
            onChange={(selectedOption) =>
              setValue(
                "fieldOfStudy",
                selectedOption ? selectedOption.value : "",
                {
                  shouldValidate: true,
                }
              )
            }
            value={fieldOptions.find(
              (option) => option.value === watch("fieldOfStudy")
            )}
            isSearchable
            noOptionsMessage={() => "رشته‌ای یافت نشد"}
          />}
 
          {errors.fieldOfStudy && <span>{errors.fieldOfStudy.message}</span>}
        </div>
        <div className="form-group">
          <label>نوع دانشگاه محل تحصیل:</label>
          <select {...register("universityType")}>
            <option value="">انتخاب کنید</option>
            {universityTypes.map((uniType) => (
              <option
                key={uniType.UniversityTypeId}
                value={uniType.UniversityTypeId}
              >
                {uniType.UniversityTypeName}
              </option>
            ))}
          </select>
          {errors.universityType && (
            <span>{errors.universityType.message}</span>
          )}
        </div>
        <div className="form-group">
          <label>نام دانشگاه محل تحصیل:</label>
          <input
            type="text"
            {...register("universityName")}
            disabled={!selectedUniversityType}
          />
          {errors.universityName && (
            <span>{errors.universityName.message}</span>
          )}
        </div>
        <div className="form-group">
          <label>تاریخ فارغ‌التحصیلی:</label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            inputClass="custom-date-input"
            value={graduationDatePickerValue}
            style={{ width: "100%" }}
            placeholder="تاریخ را انتخاب کنید"
            onChange={(value) => {
              if (value) {
                const gregorianDate = value.convert(gregorian).toDate();
                console.log(gregorianDate);
                setValue("graduationDate", gregorianDate, {
                  shouldValidate: true,
                });
              }
            }}
          />
          {errors.graduationDate && (
            <span>{errors.graduationDate.message}</span>
          )}
        </div>
        <div className="form-group">
          <label>معدل:</label>
          <input type="number" step="0.01" {...register("gpa")} />
          {errors.gpa && <span>{errors.gpa.message}</span>}
        </div>
        <div className="form-group">
          {requiredFields.map((field, index) => (
            <div key={index} className="file-upload-section">
              {!previews[field] && (
                <label htmlFor={field} className="upload-icon">
                  <span>{fieldNames[field]}</span>
                  <MdOutlineAddPhotoAlternate size={40} />
                </label>
              )}
              <input
                type="file"
                id={field}
                name={field}
                accept="image/png, image/jpeg, image/jpg"
                style={{ display: "none" }}
                ref={(el) => (fileInputs.current[field] = el)}
                onChange={(e) => handleFileChange(e, field)}
              />
              {console.log("a;skdjklajsd", previews)}
              {previews[field] && (
                <div className="image-preview">
                  <img
                    src={
                      previews[field] !== undefined
                        ? `https://api.iranrtc.com/api/file/user/${previews[field]}`
                        : previews[field]
                    }
                    alt="Uploaded"
                  />
                  <button
                    className="remove-btn"
                    onClick={() => handleRemoveImage(field)}
                  >
                    <FaTimes />
                  </button>
                </div>
              )}
              {errorsFile[field] && (
                <small className="error">{errorsFile[field]}</small>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="educationSubmitBtns">
        <button onClick={handlePreviousStep} className="submit-btn">
          مرحله قبل
        </button>
        <button type="submit" className="submit-btn" disabled={!isNextEnabled}>
          مرحله بعد
        </button>
      </div>
    </form>
  );
};

export default EducationForm;
