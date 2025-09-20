import { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

export const useFormLogic = ({ onNext }) => {
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem("formData");
    return savedData
      ? JSON.parse(savedData)
      : {
          nationalCode: "",
          firstName: "",
          lastName: "",
          fatherName: "",
          phoneNumber: "",
          mobile: "",
          birtDate: "",
          provice: "",
          city: "",
          religion: "",
          mariage: "",
          children: "",
          gender: "",
        };
  });

  const [isEditable, setIsEditable] = useState(false);
  const [errors, setErrors] = useState({});
  const [religions, setReligions] = useState([]);
  const [genders, setGenders] = useState([]);
  const [maritalStatuses, setMaritalStatuses] = useState([]);
  const [apiError, setApiError] = useState(null);
  const [loadingApi, setLoadingApi] = useState(true);

  const fetchLists = useCallback(async () => {
    setLoadingApi(true);
    setApiError(null);
    try {
      const [religionResponse, genderResponse, marriageResponse] =
        await Promise.all([
          api.get("/religion/religions", { headers: { DEBUG: true } }),
          api.get("/gender/genders", { headers: { DEBUG: true } }),
          api.get("/marriage/marriages", { headers: { DEBUG: true } }),
        ]);

      setReligions(religionResponse.data?.Result || []);
      setGenders(
        genderResponse.data?.Result.filter((item) => item.GenderId !== "3") ||
          []
      );
      setMaritalStatuses(marriageResponse.data?.Result || []);
    } catch (err) {
      console.error("Error fetching lists in useFormLogic:", err);
      setApiError("خطا در دریافت داده‌های دین، جنسیت یا وضعیت تاهل!");
    } finally {
      setLoadingApi(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  const isPersian = (text) => /^[\u0600-\u06FF\s]+$/.test(text);

  const validateNationalCode = (nationalCode) => {
    if (!/^\d{10}$/.test(nationalCode)) return false;
    let checkDigit = parseInt(nationalCode[9]);
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(nationalCode[i]) * (10 - i);
    }
    let remainder = sum % 11;
    let calculatedCheckDigit = remainder < 2 ? remainder : 11 - remainder;
    return checkDigit === calculatedCheckDigit;
  };

  const isValidPhoneNumber = (phone) => /^09[0-9]{9}$/.test(phone);
  const isValidIdNumber = (idNumber) =>
    /^\d{1,10}$/.test(idNumber) && !/^0+$/.test(idNumber);

  const validateForm = (name, value) => {
    let newErrors = { ...errors };

    if (
      ["firstName", "lastName", "fatherName"].includes(name) &&
      value &&
      !isPersian(value)
    ) {
      newErrors[name] = "فقط حروف فارسی مجاز است";
    } else if (["firstName", "lastName", "fatherName"].includes(name)) {
      delete newErrors[name];
    }

    if (name === "nationalCode" && value && !validateNationalCode(value)) {
      newErrors[name] = "کد ملی نامعتبر است";
    } else if (name === "nationalCode") {
      delete newErrors[name];
    }

    if (name === "phoneNumber" && value && !isValidIdNumber(value)) {
      newErrors[name] = "شماره شناسنامه نامعتبر است";
    } else if (name === "phoneNumber") {
      delete newErrors[name];
    }

    if (name === "mobile" && value && !isValidPhoneNumber(value)) {
      newErrors[name] = "شماره تلفن همراه نامعتبر است";
    } else if (name === "mobile") {
      delete newErrors[name];
    }

    if (name === "birtDate" && !value) {
      newErrors[name] = "تاریخ تولد را وارد کنید";
    } else if (name === "birtDate") {
      delete newErrors[name];
    }

    if (name === "provice" && !value) {
      newErrors[name] = "استان را انتخاب کنید";
    } else if (name === "provice") {
      delete newErrors[name];
    }

    if (name === "city" && !value && formData.provice) {
      newErrors[name] = "لطفاً شهر را انتخاب کنید";
    } else if (name === "city") {
      delete newErrors[name];
    }

    if (name === "religion" && !value) {
      newErrors[name] = "دین را انتخاب کنید";
    } else if (name === "religion") {
      delete newErrors[name];
    }

    if (name === "gender" && !value) {
      newErrors[name] = "جنسیت را انتخاب کنید";
    } else if (name === "gender") {
      delete newErrors[name];
    }

    if (name === "mariage" && !value) {
      newErrors[name] = "وضعیت تاهل را انتخاب کنید";
    } else if (name === "mariage") {
      delete newErrors[name];
    }

    if (
      name === "mariage" &&
      value &&
      value === "مجرد" &&
      formData.children !== "0"
    ) {
      newErrors["children"] = "برای مجرد تعداد فرزند باید صفر باشد";
    } else if (
      name === "children" &&
      formData.mariage === "مجرد" &&
      value !== "0"
    ) {
      newErrors[name] = "برای مجرد تعداد فرزند باید صفر باشد";
    } else if (name === "children") {
      delete newErrors[name];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log("تغییر توی useFormLogic:", name, value);
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    if (isEditable) validateForm(name, value);
  };

  const toggleEdit = () => {
    if (isEditable) {
      localStorage.setItem("formData", JSON.stringify(formData));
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
      localStorage.setItem("formData", JSON.stringify(formData));
      onNext();
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("formData")) {
      localStorage.setItem("formData", JSON.stringify(formData));
    }
  }, []);

  return {
    formData,
    setFormData,
    isEditable,
    errors,
    handleChange,
    toggleEdit,
    handleSubmit,
    religions,
    genders,
    maritalStatuses,
    apiError,
    loadingApi,
  };
};
