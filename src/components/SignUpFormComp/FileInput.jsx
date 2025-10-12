import React, { useRef, useState } from "react";
import "./FileInput.scss";
import { FaTimes } from "react-icons/fa";
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import { upload } from "../../apiService";

const FileInput = ({
  handlePreviousStep,
  fileError,
  onNext,
  updateFormData,
  savedData,
}) => {
  const [UpoadFileIds, setUploadFileIds] = useState({});
  const [previews, setPreviews] = useState({
    profileImage: null,
    nationalCard: null,
    birthCertPage1: null,
    birthCertPage2: null,
    birthCertPage3: null,
    educationCertificate: null,
  });
  const [errors, setErrors] = useState({
    profileImage: null,
    nationalCard: null,
    birthCertPage1: null,
    birthCertPage2: null,
    birthCertPage3: null,
    educationCertificate: null,
  });
  const [dragOver, setDragOver] = useState({}); // حالت درگ برای هر فیلد

  const UploadFiles = async (file, fileIdName) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const fileResponse = await upload.post("/upload", formData);
      if (fileResponse.data.Status === "success") {
        console.log("fileResponse:", fileResponse);
        setUploadFileIds((prev) => ({
          ...prev,
          [fileIdName]: fileResponse.data.insertedId,
        }));
      }
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const fileInputs = useRef({});

  const handleFileChange = (file, fileIdName) => {
    const validFormats = ["image/jpeg", "image/png", "image/jpg"];
    const maxSize = 500 * 1024;

    if (!validFormats.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        [fileIdName]: "فرمت تصویر معتبر نیست (فقط jpeg, png, jpg)",
      }));
      return;
    }

    if (file.size > maxSize) {
      setErrors((prev) => ({
        ...prev,
        [fileIdName]: "حجم تصویر نباید بیشتر از ۵۰۰ کیلوبایت باشد",
      }));
      return;
    }

    UploadFiles(file, fileIdName);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviews((prev) => ({ ...prev, [fileIdName]: reader.result }));
      setErrors((prev) => ({ ...prev, [fileIdName]: null }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (name) => {
    setPreviews((prev) => ({ ...prev, [name]: null }));
    if (fileInputs.current[name]) {
      fileInputs.current[name].value = "";
    }
    setErrors((prev) => ({
      ...prev,
      [name]: `بارگذاری ${fieldNames[name]} الزامی است`,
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

  const requiredFields = [
    "profileImage",
    "nationalCard",
    "birthCertPage1",
    "birthCertPage2",
    "birthCertPage3",
    "birthCertPage4",
  ];

  const fieldNames = {
    profileImage: "عکس پرسنلی",
    nationalCard: "تصویر کارت ملی",
    birthCertPage1: "صفحه اول شناسنامه",
    birthCertPage2: "صفحه دوم شناسنامه",
    birthCertPage3: "صفحه سوم شناسنامه",
    birthCertPage4: "صفحه توضیحات شناسنامه",
  };

  const isNextEnabled = requiredFields.every(
    (field) =>  field === "profileImage" || field === "nationalCard"? !!UpoadFileIds?.[field] :true
  );

  const handleNextClick = () => {
    if (!isNextEnabled) {
      const newErrors = {};
      requiredFields.forEach((field) => {
        // console.log("requireeeeee", field);
        if (!previews[field]) {
          if( field === "profileImage" || field === "nationalCard")
            {(newErrors[field] = `بارگذاری ${fieldNames[field]} الزامی است`)}
       
        }
      });
      setErrors((prev) => ({ ...prev, ...newErrors }));
    } else {
      console.log(UpoadFileIds);
      updateFormData(UpoadFileIds, "Files");
      onNext();
    }
  };

  React.useEffect(() => {
    if (savedData) {
      setUploadFileIds(savedData);
    }
  }, [savedData]);

  return (
    <>
      <small className="file-size-note" style={{ color: "#e55604" }}>
        *** حداکثر حجم قابل قبول برای هر فایل ۵۰۰ کیلوبایت می‌باشد.
      </small>
      <br />
      <small className="file-size-note" style={{ color: "#e55604" }}>
        *** فرمت قابل قبول برای تصاویر، jpeg، png وjpg می‌باشد.
      </small>
      <div className="file-input-container">
        {requiredFields.map((field, index) => (
          <div key={index} className="file-upload-section">
            {field === "profileImage"
              ? "عکس پرسنلی خود را بارگذاری کنید."
              : field === "nationalCard"
              ? "تصویر کارت ملی خود را بارگذاری کنید."
              : field === "educationCertificate"
              ? "تصویر آخرین مدرک تحصیلی خود را بارگذاری کنید."
              : `تصویر ${fieldNames[field]} خود را بارگذاری کنید.`}
            {!previews[field] && (
              <div
                className={`drag-drop-area ${
                  dragOver[field] ? "drag-over" : ""
                }`}
                onDragOver={(e) => handleDragOver(e, field)}
                onDragLeave={(e) => handleDragLeave(e, field)}
                onDrop={(e) => handleDrop(e, field)}
              >
                <label htmlFor={field} className="upload-icon">
                  <span></span>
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
                <span></span>
                <img src={previews[field]} alt="Uploaded" />
                <button
                  className="remove-btn"
                  onClick={() => handleRemoveImage(field)}
                >
                  <FaTimes />
                </button>
              </div>
            )}
            {errors[field] && <small className="error">{errors[field]}</small>}
          </div>
        ))}
        {fileError && <small className="error">{fileError}</small>}
        <br />
        <div className="button-group">
          <button className="prev-button" onClick={handlePreviousStep}>
            مرحله قبل
          </button>
          <button
            className="next-button"
            onClick={handleNextClick}
            // disabled={!isNextEnabled}
          >
            مرحله‌ی بعد
          </button>
        </div>
      </div>
    </>
  );
};

export default FileInput;
