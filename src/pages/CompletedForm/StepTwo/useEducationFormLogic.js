import { useState, useEffect, useCallback } from "react";
import { api, upload } from "../../../apiService";

export const useEducationFormLogic = ({ onNext, onPrevious }) => {
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem("educationData");
    return savedData
      ? JSON.parse(savedData)
      : {
          degree: "",
          fieldOfStudy: "",
          universityType: "",
          universityName: "",
          graduationDate: "",
          gpa: "",
          certificate: null,
        };
  });

  const [isEditable, setIsEditable] = useState(false);
  const [errors, setErrors] = useState({});
  const [certificatePreview, setCertificatePreview] = useState(null);
  const [certificateFileId, setCertificateFileId] = useState(null);

  const isPersian = (text) => /^[\u0600-\u06FF\s]+$/.test(text);

  const validateForm = (name, value) => {
    let newErrors = { ...errors };
    const today = new Date();

    if (name === "degree" && !value) {
      newErrors[name] = "مقطع تحصیلی را انتخاب کنید";
    } else if (name === "degree") {
      delete newErrors[name];
    }

    if (name === "fieldOfStudy" && !value) {
      newErrors[name] = "تحصیلی و گرایش را انتخاب کنید";
    } else if (name === "fieldOfStudy") {
      delete newErrors[name];
    }

    if (name === "universityType" && !value) {
      newErrors[name] = "نوع دانشگاه محل تحصیل را انتخاب کنید";
    } else if (name === "universityType") {
      delete newErrors[name];
    }

    if (name === "universityName" && !value) {
      newErrors[name] = "نام دانشگاه محل تحصیل را وارد کنید";
    } else if (name === "universityName" && value && !isPersian(value)) {
      newErrors[name] = "نام دانشگاه محل تحصیل باید با حروف فارسی باشد";
    } else if (name === "universityName") {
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

    if (name === "certificate" && !value) {
      newErrors[name] = "تصویر مدرک تحصیلی الزامی است";
    } else if (name === "certificate") {
      delete newErrors[name];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log("تغییر در useEducationFormLogic:", name, value); // دیباگ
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

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validFormats = ["image/jpeg", "image/png", "image/jpg"];
    const maxSize = 2 * 1024 * 1024;

    if (!validFormats.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        certificate: "فرمت تصویر معتبر نیست (فقط jpeg, png, jpg)",
      }));
      return;
    }

    if (file.size > maxSize) {
      setErrors((prev) => ({
        ...prev,
        certificate: "حجم تصویر نباید بیشتر از ۲ مگابایت باشد",
      }));
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const fileResponse = await upload.post("/upload", formData);
      console.log("File upload response:", fileResponse.data); // دیباگ
      if (fileResponse.data.status === "success") {
        setCertificateFileId(fileResponse.data.insertedId);
        const reader = new FileReader();
        reader.onloadend = () => {
          setCertificatePreview(reader.result);
          setFormData((prev) => ({ ...prev, certificate: reader.result }));
          validateForm("certificate", reader.result);
        };
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setErrors((prev) => ({
        ...prev,
        certificate: "خطا در آپلود فایل!",
      }));
    }
  };

  const handleRemoveImage = () => {
    setCertificatePreview(null);
    setCertificateFileId(null);
    setFormData((prev) => ({ ...prev, certificate: null }));
    validateForm("certificate", null);
  };

  const toggleEdit = () => {
    if (isEditable) {
      localStorage.setItem("educationData", JSON.stringify(formData));
    }
    setIsEditable(!isEditable);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateForm(key, formData[key]) ? null : errors[key];
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0 && onNext) {
      localStorage.setItem("educationData", JSON.stringify(formData));
      onNext();
    }
  };

  const handlePrevious = (e) => {
    e.preventDefault();
    localStorage.setItem("educationData", JSON.stringify(formData));
    if (onPrevious) onPrevious();
  };

  useEffect(() => {
    if (!localStorage.getItem("educationData")) {
      localStorage.setItem("educationData", JSON.stringify(formData));
    }
  }, []);

  return {
    formData,
    setFormData,
    isEditable,
    errors,
    handleChange,
    handleDateChange,
    handleFileChange,
    handleRemoveImage,
    toggleEdit,
    handleSubmit,
    handlePrevious,
    certificatePreview,
    certificateFileId,
  };
};
