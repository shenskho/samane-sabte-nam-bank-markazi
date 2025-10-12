import { useState, useEffect } from "react";
import { api } from "../../../apiService";

export const useStepThreeLogic = ({ onNext, onPrevious }) => {
  const [formData, setFormData] = useState({
    postalCode: "",
    city: "",
    address: "",
    mobile: "",
    province: "",
  });

  const [isEditable, setIsEditable] = useState(false);
  const [errors, setErrors] = useState({});
  const [hasEdited, setHasEdited] = useState(false);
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
          const contact = response.data.Result.ApplicantContactRef;
          const loadedData = {
            postalCode: contact?.ContactPostalCode || "",
            city: contact?.ContactResidenceCountyRef?.GeographyName || "",
            address: contact?.ContactResidenceAddress || "",
            mobile:
              response.data.Result.ApplicantProfileRef
                ?.ProfileMobileNumber || "",
            province: contact?.ContactResidenceProvinceRef?.GeographyName || "",
          };
          setFormData(loadedData);
          console.log("Loaded formData:", loadedData); // دیباگ
        }
      } catch (err) {
        console.error(
          "Error fetching applicant contact data in StepThree:",
          err
        );
      } finally {
        setLoadingApi(false);
      }
    };
    fetchData();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!/^09[0-9]{9}$/.test(formData.mobile)) {
      newErrors.mobile = "شماره تلفن نامعتبر است";
    }
    if (!/^\d{10}$/.test(formData.postalCode)) {
      newErrors.postalCode = "کد پستی نامعتبر است";
    }
    if (!formData.province) {
      newErrors.province = "استان را انتخاب کنید";
    }
    if (!formData.city) {
      newErrors.city = "شهر را انتخاب کنید";
    }
    if (!formData.address) {
      newErrors.address = "آدرس را وارد کنید";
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
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setHasEdited(true);
    console.log("Updated formData:", { ...formData, [name]: value }); // دیباگ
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
      localStorage.setItem("stepThreeData", JSON.stringify(formData));
      if (onNext) onNext();
    }
  };

  const handlePrevious = (e) => {
    e.preventDefault();
    localStorage.setItem("stepThreeData", JSON.stringify(formData));
    if (onPrevious) onPrevious();
  };

  const toggleEdit = () => {
    if (isEditable) {
      const updatedData = {
        postalCode: formData.postalCode || "",
        city: formData.city || "",
        address: formData.address || "",
        mobile: formData.mobile || "",
        province: formData.province || "",
      };
      setFormData(updatedData);
      if (!hasEdited || validateForm()) {
        localStorage.setItem("stepThreeData", JSON.stringify(updatedData));
        setIsEditable(false);
        setHasEdited(false);
      }
    } else {
      setIsEditable(true);
    }
  };

  return {
    formData,
    isEditable,
    errors,
    handleChange,
    handleNext,
    handlePrevious,
    toggleEdit,
    loadingApi,
  };
};
