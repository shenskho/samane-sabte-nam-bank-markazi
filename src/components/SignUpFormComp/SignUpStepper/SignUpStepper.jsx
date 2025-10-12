import React, { useState, useEffect, useRef } from "react";
import "./SignUpStepper.scss";
import SignUpForm from "../SignUpForm";
import EducationForm from "./EducationForm/EducationForm";
import ContactForm from "./ContactForm/ContactForm";
import BackgroundForm from "./BackgroundForm/BackgroundForm";
import FileInput from "../FileInput";
import { useLocation, useNavigate } from "react-router";
import Swal from "sweetalert2";

import { api } from "../../../apiService";
// import { useNavigationPrompt } from "../../../customHook/useNavigationPrompt"; // مسیر را تغییر بده

const SignUpStepper = ({
  initialData,
  successMessage,
  redirectAfterSubmit = true,
}) => {
  
  const [currentStep, setCurrentStep] = useState(1);
  const [allFormData, setAllFormData] = useState({});
  const [gender, setGender] = useState(null);
  const persianNumbers = ["۱", "۲", "۳", "۴", "۵"];
  const navigate = useNavigate();

  const isHandlingBackRef = useRef(false); // برای جلوگیری از لوپ
  const location = useLocation();
  const navigationType = useNavigate(); // 'PUSH' | 'POP' | 'REPLACE'

  // هشدار هنگام بستن یا رفرش
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (currentStep > 1) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [currentStep]);

  // ✅ هشدار هنگام BACK
  useEffect(() => {
    if (navigationType === "POP" && currentStep > 1 && !isHandlingBackRef.current) {
      isHandlingBackRef.current = true; // تا دوباره اجرا نشه

      Swal.fire({
        title: "بازگشت به صفحه قبل؟",
        text: "اطلاعات ذخیره‌نشده ممکنه حذف بشه!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "برو عقب",
        cancelButtonText: "بمون اینجا",
      }).then((result) => {
        if (!result.isConfirmed) {
          navigate(1); // برگرد به جلو (لغو back)
        }
        isHandlingBackRef.current = false;
      });
    }
  }, [location.key]);
  const steps = [
    "اطلاعات فردی",
    "اطلاعات تحصیلی",
    "اطلاعات محل سکونت",
    "بارگذاری تصاویر",
    "سوابق",
  ];

  // useEffect(() => {
  //   const savedData = JSON.parse(localStorage.getItem("signupData"));
  //   console.log("Loaded from localStorage:", savedData);
  //   //چک کردن لوکال استوریج، اگر بیشتر 30دیقه بشه، لوکال استوریج پاک بشه
  //   if (savedData && savedData.timestamp) {
  //     const currentTime = new Date().getTime();
  //     const savedTime = savedData.timestamp;
  //     const thirtyMinutes = 30 * 60 * 1000;
  //     if (currentTime - savedTime > thirtyMinutes) {
  //       localStorage.removeItem("signupData");
  //       setAllFormData({});
  //       setCurrentStep(1);
  //       console.log("Data expired, localStorage cleared");
  //     } else {
  //       setAllFormData(savedData.data || {});
  //     }
  //   } else {
  //     setAllFormData({});
  //   }
  // }, []);


  const updateFormData = (stepData, stepKey) => {
    console.log(`Updating ${stepKey}:`, stepData);
    const updatedData = { ...allFormData, [stepKey]: stepData };
    const dataToSave = {
      data: updatedData,
      timestamp: new Date().getTime(),
    };
    setAllFormData(updatedData);
    localStorage.setItem("signupData", JSON.stringify(dataToSave));
  };

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinalSubmit = () => {
    localStorage.removeItem("signupData");
    if (redirectAfterSubmit) {
      navigate(-1);
    }
  };

  const renderContent = () => {
    console.log("Current allFormData:", allFormData);
    switch (currentStep) {
      case 1:
        return (
          <SignUpForm
            initialData={initialData}
            onNext={handleNextStep}
            setGender={setGender}
            updateFormData={updateFormData}
            savedData={allFormData.step1 || {}}
          />
        );
      case 2:
        return (
          <EducationForm
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            savedData={allFormData.step2 || {}}
          />
        );
      case 3:
        return (
          <ContactForm
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            savedData={allFormData.step3 || {}}
          />
        );
      case 4:
        return (
          <FileInput
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            savedData={allFormData.step4 || {}}
          />
        );
      case 5:
        return (
          <BackgroundForm
            handlePreviousStep={handlePreviousStep}
            onFinalSubmit={handleFinalSubmit}
            allFormData={allFormData}
            gender={gender}
            updateFormData={updateFormData}
            savedData={allFormData.step5 || {}}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="stepper-container">
      <div className="stepper">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`step ${index + 1 <= currentStep ? "active" : ""}`}
          >
            <div className="step-number">{persianNumbers[index]}</div>
            <div className="step-label">{step}</div>
          </div>
        ))}
      </div>
      <div className="step-content">{renderContent()}</div>
    </div>
  );
};

export default SignUpStepper;
