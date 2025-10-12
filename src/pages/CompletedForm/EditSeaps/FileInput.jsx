import React, { useRef, useState } from "react";
import "./FileInput.scss";
import { FaTimes } from "react-icons/fa";
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import { upload } from "../../../apiService";
import Swal from "sweetalert2";
import { api } from "../../../apiService";
import { useAuth } from "../../../AuthContext";
import { useNavigate } from "react-router";

const FileInput = ({
  handlePreviousStep,
  fileError,
  onNext,
  updateFormData,
  savedData,
  setAllFormData,
}) => {
  const { logout } = useAuth();
  const [UpoadFileIds, setUploadFileIds] = useState();
  console.log("اظلاعات .مسنیبمسنی", savedData);
  const navigate = useNavigate();
  React.useEffect(() => {
    if (savedData) {
      // مقداردهی اولیه شناسه فایل‌ها
      setUploadFileIds({
        RecordPeronalImageRef:
          savedData.RecordPeronalImageRef?.UploadID || null,
        RecordNationaCardImageRef:
          savedData.RecordNationaCardImageRef?.UploadID || null,
        RecordFirstPageIDNImageRef:
          savedData.RecordFirstPageIDNImageRef?.UploadID || null,
        RecordSecondPageIDNImageRef:
          savedData.RecordSecondPageIDNImageRef?.UploadID || null,
        RecordThirdPageIDNImageRef:
          savedData.RecordThirdPageIDNImageRef?.UploadID || null,
        RecordLastPageIDNImageRef:
          savedData.RecordThirdPageIDNImageRef?.UploadID || null,
        // اگر مدرک تحصیلی هم داری، مشابه اضافه کن
        // educationCertificate: savedData.YourFieldForEducationCert?.UploadID || null,
      });

      // مقداردهی پیش‌نمایش تصاویر بر اساس آدرس فایل
      setPreviews({
        RecordPeronalImageRef: savedData.RecordPeronalImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordPeronalImageRef.UploadUniqueID}`
          : null,
        RecordNationaCardImageRef: savedData.RecordNationaCardImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordNationaCardImageRef.UploadUniqueID}`
          : null,
        RecordFirstPageIDNImageRef: savedData.RecordFirstPageIDNImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordFirstPageIDNImageRef.UploadUniqueID}`
          : null,
        RecordSecondPageIDNImageRef: savedData.RecordSecondPageIDNImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordSecondPageIDNImageRef.UploadUniqueID}`
          : null,
        RecordThirdPageIDNImageRef: savedData.RecordThirdPageIDNImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordThirdPageIDNImageRef.UploadUniqueID}`
          : null,
        RecordLastPageIDNImageRef: savedData.RecordLastPageIDNImageRef
          ? `https://api.iranrtc.com/api/file/user/${savedData.RecordLastPageIDNImageRef.UploadUniqueID}`
          : null,

        educationCertificate: null, // اگر داری مقدارش رو ست کن
      });
    }
  }, [savedData]);

  const [previews, setPreviews] = useState({
    RecordPeronalImageRef: null,
    RecordNationaCardImageRef: null,
    RecordFirstPageIDNImageRef: null,
    RecordSecondPageIDNImageRef: null,
    RecordThirdPageIDNImageRef: null,
    educationCertificate: null,
  });

  const [errors, setErrors] = useState({
    RecordPeronalImageRef: null,
    RecordNationaCardImageRef: null,
    RecordFirstPageIDNImageRef: null,
    RecordSecondPageIDNImageRef: null,
    RecordThirdPageIDNImageRef: null,
    educationCertificate: null,
  });

  const UploadFiles = async (file, fileIdName) => {
    try {
      const formData = new FormData();
      formData.append("file", file); // 'file' is the key your backend expects

      const fileResponse = await upload.post("/upload", formData);
      if (fileResponse.data.Status === "success") {
        //Iman - turn to Uppercase
        console.log("fileResponse");
        console.log(fileResponse);

        setUploadFileIds((prev) => ({
          ...prev,
          [fileIdName]: fileResponse.data.insertedId,
        }));
      }
    } catch (error) {
      console.log(error);
    }
  };
  console.log("UpoadFileIds", UpoadFileIds);
  const fileInputs = useRef({});
  const handleFileChange = (e, fileIdName) => {
    const { name, files } = e.target;
    if (files[0]) {
      const file = files[0];
      const validFormats = ["image/jpeg", "image/png", "image/jpg"];
      const maxSize = 2 * 1024 * 1024; // ۲ مگابایت

      // چک کردن فرمت
      if (!validFormats.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          [name]: "فرمت تصویر معتبر نیست (فقط jpeg, png, jpg)",
        }));
        return;
      }

      // چک کردن حجم
      if (file.size > maxSize) {
        setErrors((prev) => ({
          ...prev,
          [name]: "حجم تصویر نباید بیشتر از ۲ مگابایت باشد",
        }));
        return;
      } else {
        const file = e.target.files[0];
        console.log(file);
        UploadFiles(file, fileIdName);
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({ ...prev, [name]: reader.result }));
        setErrors((prev) => ({ ...prev, [name]: null })); // حذف خطا
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (name) => {
    setPreviews((prev) => ({ ...prev, [name]: null }));
    if (fileInputs.current[name]) {
      fileInputs.current[name].value = ""; // ریست اینپوت
    }
    setErrors((prev) => ({
      ...prev,
      [name]: `بارگذاری ${fieldNames[name]} الزامی است`,
    }));
  };

  const requiredFields = [
    "RecordPeronalImageRef",
    "RecordNationaCardImageRef",
    "RecordFirstPageIDNImageRef",
    "RecordSecondPageIDNImageRef",
    "RecordThirdPageIDNImageRef",
    "RecordLastPageIDNImageRef",
  ];

  const fieldNames = {
    RecordPeronalImageRef: "عکس پرسنلی",
    RecordNationaCardImageRef: "تصویر کارت ملی",
    RecordFirstPageIDNImageRef: "صفحه اول شناسنامه",
    RecordSecondPageIDNImageRef: "صفحه دوم شناسنامه",
    RecordThirdPageIDNImageRef: "صفحه سوم شناسنامه",
    RecordLastPageIDNImageRef: "صفحه توضیحات شناسنامه",
  };

  const isNextEnabled = requiredFields.every((field) =>
    field === "RecordPeronalImageRef" || field === "RecordNationaCardImageRef"
      ? previews[field] !== null
      : true
  );

  const handleNextClick = () => {
    // console.log("UpoadFileIds", UpoadFileIds);
    if (!isNextEnabled) {
      const newErrors = {};

      requiredFields.forEach((field) => {
        // console.log("requireeeeee", field);
        if (!previews[field]) {
          if (
            field === "RecordPeronalImageRef" ||
            field === "RecordNationaCardImageRef"
          ) {
            newErrors[field] = `بارگذاری ${fieldNames[field]} الزامی است`;
          }
        }
      });
      setErrors((prev) => ({ ...prev, ...newErrors }));
    } else {
      console.log(UpoadFileIds);
      updateFormData(UpoadFileIds, "Files");
      onNext();
      PostData();
    }
  };
  const getApplicantData = async () => {
    try {
      if (localStorage.getItem("RayanToken") !== null) {
        const response = await api.get(
          `/applicant/${localStorage.getItem("Apllicant")}`,
          {
            headers: {
              DEBUG: true,
              UI: true,
              Authorization: localStorage.getItem("RayanToken"),
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.data.error && response.data.Status === 200) {
          setAllFormData(response.data.Result);
          updateFormData(UpoadFileIds, "Files");
          onNext();
          console.log("PostData response:", response.data.Result);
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
        }
      }
    } catch (error) {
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
            } else {
              logout();
              navigate("/login");
            }
          });
        }
      }
      console.log(error);
    }
  };

  const PostData = async (data) => {
    console.log("befor try", savedData);
    try {
      console.log("sadasjhrwqejrnqwrewq", UpoadFileIds);
      const params = {
        RecordId: savedData.RecordId,
        RecordQuotaRef: savedData.RecordQuotaRef.QuotaId,
        ProfileDisabilityDesc: savedData.ProfileDisabilityDesc || null,
        RecordWorkedMonthes: savedData.RecordWorkedMonthes,
        RecordDutyStatusRef: savedData.RecordDutyStatusRef || null,
        RecordDutyMonthes: Number(savedData.RecordDutyMonthes),
        RecordDutyEndDate: savedData.RecordDutyEndDate,

        RecordPeronalImageRef:
          UpoadFileIds?.RecordPeronalImageRef?.UploadID ||
          UpoadFileIds?.RecordPeronalImageRef,
        RecordNationaCardImageRef:
          UpoadFileIds?.RecordNationaCardImageRef?.UploadID ||
          UpoadFileIds?.RecordNationaCardImageRef,
        RecordFirstPageIDNImageRef:
          UpoadFileIds?.RecordFirstPageIDNImageRef?.UploadID ||
          UpoadFileIds?.RecordFirstPageIDNImageRef,
        RecordSecondPageIDNImageRef:
          UpoadFileIds?.RecordSecondPageIDNImageRef?.UploadID ||
          UpoadFileIds?.RecordSecondPageIDNImageRef,
        RecordThirdPageIDNImageRef:
          UpoadFileIds?.RecordThirdPageIDNImageRef?.UploadID ||
          UpoadFileIds?.RecordThirdPageIDNImageRef,
        RecordNeedsSecretary: savedData.RecordNeedsSecretary,
        RecordLastPageIDNImageRef:
          UpoadFileIds?.RecordLastPageIDNImageRef?.UploadID ||
          UpoadFileIds?.RecordLastPageIDNImageRef,
        RecordQuranMemorizer: savedData.RecordQuranMemorizer,
        // برای قسمت نیاز به منشی
        // QuotaExtraOption: data.quotaExtraOption || null,
        // برای بخش اضافات سهمیه ها
      };

      console.log("sadasjhrwqejrnqwrewq", params);
      console.log("BackgroundForm params:", params);

      const response = await api.put(`/record/${params.RecordId}`, [params], {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("RayanToken"),
        },
      });

      console.log("BackgroundForm response:", response);
      if (response.data?.Status === 200) {
        getApplicantData();
      } else if (response?.status === 403) {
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
            } else {
              logout();
              window.location.reload();
            }
          });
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
            } else {
              logout();
              window.location.reload();
            }
          });
        }
      }
      console.error("Error posting record data:", err);
    }
  };

  React.useEffect(() => {
    if (savedData) {
      setUploadFileIds(savedData);
    }
  }, [savedData]);

  return (
    <div className="file-input-container">
      {requiredFields.map((field, index) => (
        <div key={index} className="file-upload-section">
          {!previews[field] && (
            <label htmlFor={field} className="upload-icon">
              <span>
                {field === "RecordPeronalImageRef"
                  ? "عکس پرسنلی خود را بارگذاری کنید."
                  : field === "RecordNationaCardImageRef"
                  ? "تصویر کارت ملی خود را بارگذاری کنید."
                  : field === "educationCertificate"
                  ? "تصویر آخرین مدرک تحصیلی خود را بارگذاری کنید."
                  : `تصویر ${fieldNames[field]} خود را بارگذاری کنید.`}
              </span>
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
  );
};

export default FileInput;
