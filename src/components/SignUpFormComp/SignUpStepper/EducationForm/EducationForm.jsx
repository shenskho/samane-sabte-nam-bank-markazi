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
import Select from "react-select";
import Swal from "sweetalert2";

const schema = yup.object().shape({
  degree: yup.string().required("مقطع تحصیلی را انتخاب کنید"),
  fieldOfStudy: yup.string().required("تحصیلی و گرایش را وارد کنید"),
  universityType: yup.string().when("degree", {
    is: (value) => ["1"].includes(value),
    then: (schema) => schema.nullable().notRequired(),
    otherwise: (schema) => schema.required("نوع دانشگاه محل تحصیل را انتخاب کنید"),
  }),
  universityName: yup.string().when("degree", {
    is: (value) => ["1"].includes(value),
    then: (schema) =>
      schema
        .nullable()
        .notRequired()
        .transform((value) => (value === "" ? null : value)),
    otherwise: (schema) =>
      schema
        .required("نام دانشگاه محل تحصیل را وارد کنید")
        .matches(/^[\u0600-\u06FF\s]+$/, "نام دانشگاه محل تحصیل باید با حروف فارسی باشد"),
  }),
  graduationDate: yup.date().required("تاریخ فارغ‌التحصیلی را انتخاب کنید"),
  gpa: yup
    .string()
    .required("معدل را وارد کنید")
    .matches(
      /^\d{1,2}([.\/]\d{1,2})$/,
      "لطفاً معدل خود را با ساختار خواسته شده وارد کنید"
    )
    .test("gpa-range", "معدل باید بین ۰ تا ۲۰ باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace("/", "."));
      return numericValue >= 0 && numericValue <= 20;
    }),
});

const EducationForm = ({
  onNext,
  handlePreviousStep,
  updateFormData,
  savedData,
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
    defaultValues: savedData || {},
  });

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
  const [dragOver, setDragOver] = useState({}); // حالت درگ
  const isNextEnabled =
    requiredFields.every((field) => previews[field] !== null) &&
    Object.keys(errors).length === 0;
  const fieldNames = {
    educationCertificate: "تصویر آخرین مدرک تحصیلی",
  };
  const fileInputs = useRef({});

  const filteredFields = fields.filter(
    (field) =>
      field?.FieldGradeRef?.GradeId &&
      field.FieldGradeRef.GradeId === selectedDegree
  );

  useEffect(() => {
    if (selectedDegree) {
      setValue("fieldOfStudy", "", { shouldValidate: true });
      if (["1"].includes(selectedDegree)) {
        setValue("universityType", null, { shouldValidate: true });
        setValue("universityName", null, { shouldValidate: true });
      }
    }
  }, [selectedDegree, setValue]);

  const UploadFiles = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const fileResponse = await upload.post("/upload", formData);
      console.log("fileResponse:", fileResponse.data);
      console.log("fileResponserq234j21i5j43i5234", fileResponse.data.insertedId);
      if (fileResponse.data.Status === "success") { //Iman - turn Status to Uppercase
        setUploadFileIds(fileResponse.data.insertedId);
      }
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const handleFileChange = (file, fieldName) => {
    const validFormats = ["image/jpeg", "image/png", "image/jpg"];
    const maxSize = 500 * 1024;

    if (!validFormats.includes(file?.type)) {
      setErrorsFile((prev) => ({
        ...prev,
        [fieldName]: "فرمت تصویر معتبر نیست (فقط jpeg, png, jpg)",
      }));
      return;
    }

    if (file.size > maxSize) {
      setErrorsFile((prev) => ({
        ...prev,
        [fieldName]: "حجم تصویر نباید بیشتر از ۵۰۰ کیلوبایت باشد",
      }));
      return;
    }

    UploadFiles(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviews((prev) => ({ ...prev, [fieldName]: reader.result }));
      setErrorsFile((prev) => ({ ...prev, [fieldName]: null }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (name) => {
    setPreviews((prev) => ({ ...prev, [name]: null }));
    if (fileInputs.current[name]) {
      fileInputs.current[name].value = "";
    }
    setErrorsFile((prev) => ({
      ...prev,
      [name]: `پر کردن فیلد ${fieldNames[name]} اجباری است`,
    }));
  };

  const handleDragOver = (e, fieldName) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [fieldName]: true }));
  };

  const handleDragLeave = (e, fieldName) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [fieldName]: false }));
  };

  const handleDrop = (e, fieldName) => {
    e.preventDefault();
    setDragOver((prev) => ({ ...prev, [fieldName]: false }));
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange(file, fieldName);
    }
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

  useEffect(() => {
    if (savedData) {
      reset(savedData);
    }
  }, [savedData, reset]);

  const PostData = async (data) => {
    try {
      console.log("uploadershjethret", uploadFileIds);
      const params = {
        EducationalId: 0,
        EducationalFieldRef: data.fieldOfStudy,
        EducationalUniversityRef: ["1"].includes(data.degree)
          ? null
          : data.universityType,
        EducationalUniversity: ["1"].includes(data.degree)
          ? null
          : data.universityName,
        EducationalGraduatedDate: getRealDate(data.graduationDate),
        EducationalAverage: parseFloat(data.gpa.replace("/", ".")),
        EducationalLastDocumentRef: uploadFileIds,
      };
      console.log("EducationForm params (before POST):", params);
      const response = await api.post("/educational", params, {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("RayanToken"),
        },
      });

      console.log("EducationForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantEduacationalRef: response.data.Inserted_ID },
          "step2"
        );
        onNext();
      }
    } catch (err) {
      console.error("Error posting education data:", err);
    }
  };

  const getRealDate = (dateParam) => {
    const date = new Date(dateParam);
    const { jy, jm, jd } = jalaali.toJalaali(date);
    return `${jy}/${jm.toString().padStart(2, "0")}/${jd
      .toString()
      .padStart(2, "0")}`;
  };

  const onSubmit = (data) => {
    console.log("EducationForm data:", data);

    // بررسی فایل‌های اجباری
    const fileErrors = {};
    requiredFields.forEach((field) => {
       console.log("askdjalksj",field)
      if (!previews[field]) {
       if(field !== "educationCertificate")
       {
           fileErrors[field] = `پر کردن فیلد ${fieldNames[field]} اجباری است`
       }
      }
    });

    if (Object.keys(fileErrors).length > 0) {
      setErrorsFile((prev) => ({ ...prev, ...fileErrors }));
      return; // توقف ارسال فرم در صورت وجود خطا
    }

    // if(uploadFileIds !==null)
    // {
      updateFormData(data, "step2");
      PostData(data);
    // }
  
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const isUniversityDisabled = ["1"].includes(selectedDegree);

  const fieldOptions =
    filteredFields.length > 0
      ? filteredFields.map((item) => ({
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
      {/* <span className="color-danger">* تکمیل تمامی موارد این صفحه الزامی می باشد</span> */}
      <div className="formContent mt-2">
        
        <div className="form-group">
          <label>مقطع تحصیلی:</label>
          <select {...register("degree")} onChange={(data)=>{
            const selectedValue = data.target.value;
            const prevValue = watch("degree");
            if (selectedValue >= 1 && selectedValue <= 4) {
              // Prevent changing the value until user confirms
              data.target.value = prevValue || "";
              Swal.fire({
                icon: 'info',
                title: 'محدودیت سنی',
                text: 'با توجه به بخش دوم (بند 11) مندرج در دفترچه آزمون، محدودیت سنی برای این مقطع 40 سال می باشد، به استثناء برخی شرایط، مسئولیت ثبت نام در آزمون با توجه به شرایط سنی بر عهده داوطلب می باشد.',
                confirmButtonText: 'تایید',
                showCancelButton: true,
                cancelButtonText: 'انصراف',
                confirmButtonColor: '#3085d6',
                allowOutsideClick: false,
                allowEscapeKey: false,
              }).then((result) => {
                if (result.isConfirmed) {
                  setValue("degree", selectedValue, { shouldValidate: true });
                } else {
                  setValue("degree", prevValue || "", { shouldValidate: true });
                }
              });
            } else if (selectedValue == 5) {
              data.target.value = prevValue || "";
              Swal.fire({
                icon: 'info',
                title: 'محدودیت سنی',
                text: 'با توجه به بخش دوم (بند 11) مندرج در دفترچه آزمون، محدودیت سنی برای این مقطع 45 سال می باشد، به استثناء برخی شرایط، مسئولیت ثبت نام در آزمون با توجه به شرایط سنی بر عهده داوطلب می باشد.',
                confirmButtonText: 'تایید',
                showCancelButton: true,
                cancelButtonText: 'انصراف',
                confirmButtonColor: '#3085d6',
                allowOutsideClick: false,
                allowEscapeKey: false,
              }).then((result) => {
                if (result.isConfirmed) {
                  setValue("degree", selectedValue, { shouldValidate: true });
                } else {
                  setValue("degree", prevValue || "", { shouldValidate: true });
                }
              });
            } else {
              setValue("degree", selectedValue, { shouldValidate: true });
            }
          }}>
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
          <Select
            options={fieldOptions}
            isDisabled={!selectedDegree}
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
          />
          {errors.fieldOfStudy && <span>{errors.fieldOfStudy.message}</span>}
        </div>
        <div className="form-group">
          <label>نوع دانشگاه محل تحصیل:</label>
          <select
            {...register("universityType")}
            disabled={isUniversityDisabled || !selectedDegree}
          >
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
            disabled={isUniversityDisabled || !selectedUniversityType}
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
            style={{ width: "100%" }}
            placeholder="تاریخ را انتخاب کنید"
            onChange={(value) => {
              if (value) {
                const gregorianDate = value.convert(gregorian).toDate();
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
          <input type="text" {...register("gpa")} />
          {errors.gpa && <span>{errors.gpa.message}</span>}
          <small className="file-size-note">
            معدل را به‌صورت اعشاری وارد کنید، مانند 15.25 یا 18/00 (با . یا /).
          </small>
        </div>

        <div className="form-group">
          {requiredFields.map((field, index) => (
            <div key={index} className="file-upload-section">
                <span>{fieldNames[field]}</span>
              {!previews[field] && (
                <div
                  className={`drag-drop-area ${
                    dragOver[field] ? "drag-over" : ""
                  }`}

                  onDragOver={(e) => handleDragOver(e, field)}
                  onDragLeave={(e) => handleDragLeave(e, field)}
                  onDrop={(e) => handleDrop(e, field)}>

                       
                  <label htmlFor={field} className="upload-icon">
                  
                    <MdOutlineAddPhotoAlternate size={40} />
                  </label>
                  <input
                    type="file"
                    id={field}
                    name={field}
                    accept="image/png, image/jpeg, image/jpg"
                    style={{ display: "none" }}
                    ref={(el) => (fileInputs.current[field] = el)}
                    onChange={(e) => handleFileChange(e.target.files[0], field)}
                  />
                </div>
              )}
              {previews[field] && (
                <div className="image-preview">
                 
                  <img src={previews[field]} alt="Uploaded" />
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
          <small className="file-size-note">
            حداکثر حجم قابل قبول ۵۰۰ کیلوبایت می‌باشد.
          </small> 
        </div>
      </div>
      <div className="educationSubmitBtns">
        <button onClick={handlePreviousStep} className="submit-btn">
          مرحله قبل
        </button>
        <button type="submit" className="submit-btn" 
        // disabled={!isNextEnabled}
        >
          مرحله بعد
        </button>
      </div>
    </form>
  );
};

export default EducationForm;
