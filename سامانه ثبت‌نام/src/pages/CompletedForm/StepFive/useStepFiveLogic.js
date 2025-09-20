import { useState, useEffect } from "react";
import { api } from "../../../apiService";
import { useStepFiveData } from "./useStepFiveData";

export const useStepFiveLogic = ({ onNext, onPrevious }) => {
  const [formData, setFormData] = useState({
    quota: "",
    militaryStatus: "",
    serviceDuration: "",
    serviceEndDate: "",
  });

  const [isEditable, setIsEditable] = useState(false);
  const [loadingApi, setLoadingApi] = useState(true);
  const {
    quotaOptions,
    militaryOptions,
    loading: dataLoading,
    error: dataError,
  } = useStepFiveData();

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
          const record = response.data.Result.ApplicantRecordRef;
          const loadedData = {
            quota: record?.RecordQuotaRef?.QuotaTitle || "",
            militaryStatus: record?.RecordDutyStatusRef?.DutyStatusName || "",
            serviceDuration: record?.RecordDutyMonthes || "",
            serviceEndDate: record?.RecordDutyEndDate || "",
          };
          setFormData(loadedData);
          console.log("Loaded formData:", loadedData); // دیباگ
        }
      } catch (err) {
        console.error("Error fetching applicant record data in StepFive:", err);
      } finally {
        setLoadingApi(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    console.log("Updated formData:", { ...formData, [name]: value }); // دیباگ
  };

  const handleDateChange = (date, field) => {
    if (date) {
      const formattedDate = date.format("YYYY/MM/DD"); // فرمت شمسی
      setFormData((prevData) => ({
        ...prevData,
        [field]: formattedDate,
      }));
      console.log("Updated date:", { [field]: formattedDate }); // دیباگ
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("stepFiveData", JSON.stringify(formData));
    console.log("Form submitted:", formData); // دیباگ
    if (onNext) onNext();
  };

  const handlePrevious = (e) => {
    e.preventDefault();
    localStorage.setItem("stepFiveData", JSON.stringify(formData));
    if (onPrevious) onPrevious();
  };

  const toggleEdit = () => {
    if (isEditable) {
      localStorage.setItem("stepFiveData", JSON.stringify(formData));
      setIsEditable(false);
    } else {
      setIsEditable(true);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("stepFiveData")) {
      localStorage.setItem("stepFiveData", JSON.stringify(formData));
    }
  }, []);

  return {
    formData,
    isEditable,
    quotaOptions,
    militaryOptions,
    handleChange,
    handleDateChange,
    handleSubmit,
    handlePrevious,
    toggleEdit,
    loadingApi,
    dataLoading, // اضافه کردن dataLoading
    dataError,
  };
};
