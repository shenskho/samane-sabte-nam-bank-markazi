import React, { useState, useEffect } from "react";
import "./SignUpStepper.scss";
import SignUpForm from "./EditSeaps/SignUpForm";
import EducationForm from "./EditSeaps/EducationForm/EducationForm";
import ContactForm from "./EditSeaps/ContactForm/ContactForm";
import BackgroundForm from "./EditSeaps/BackgroundForm/BackgroundForm";
import FileInput from "./EditSeaps/FileInput";
import { useNavigate } from "react-router";
import { api } from "../../apiService";
import Swal from "sweetalert2";
import { useAuth } from "../../AuthContext";
import { Spinner } from "react-bootstrap";

const CompletedForm = ({
  initialData,
  successMessage,
  redirectAfterSubmit = true,
}) => {
  const { logout } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [allFormData, setAllFormData] = useState({});
  const [gender, setGender] = useState(null);
  const persianNumbers = ["۱", "۲", "۳", "۴", "۵"];
  const navigate = useNavigate();
  const [varifyData, SetvarifyData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEdit, setIEdit] = useState(true);
  const steps = [
    "اطلاعات فردی",
    "اطلاعات تحصیلی",
    "اطلاعات محل سکونت",
    "بارگذاری تصاویر",
    "سوابق",
  ];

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

  useEffect(() => {
    getApplicantData();
    getpreregister();
  }, []);

  const getRecept = async (preRegisterID) => {
    try {
      const response = await api.get(`preregister/preview/${preRegisterID}`, {
        headers: {
          DEBUG: true,
          UI: true,
          Authorization: localStorage.getItem("RayanToken"),
        },
      });
      if (response.data?.Status === 200) {
        SetvarifyData(response.data.Result.ResultInfo);
        console.log(
          "a;sldk;alks;dlka;lskd",
          response.data.Result.ResultInfo?.FullName ? false : true
        );
        setIEdit(response.data.Result.ResultInfo?.FullName ? false : true);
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
            } else {
              logout();
              navigate("/login");
            }
          });
        }
      }
    } finally {
      setIsLoading(false); // loading finished either success or fail
    }
  };

  const getpreregister = async () => {
    try {
      const response = await api.get(`preregister/preregisters`, {
        headers: {
          DEBUG: true,
          UI: true,
          Authorization: localStorage.getItem("RayanToken"),
        },
      });

      if (response.data?.Status === 200) {
        const prereg = response.data.Result.find(
          (item) =>
            item.PreRegisterApplicantRef?.ApplicantId ===
              localStorage.getItem("Apllicant") &&
            item.PreRegisterExamRef !== null
        );
        if (prereg) {
          await getRecept(prereg.PreRegisterId);
        } else {
          setIsLoading(false); // No preregister found, stop loading
        }
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const updateFormData = (stepData, stepKey) => {
    console.log(`Updating ${stepKey}:`, stepData);
    const updatedData = { ...allFormData, [stepKey]: stepData };
    setAllFormData(updatedData);
    // localStorage.setItem("signupData", JSON.stringify(updatedData));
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
    console.log("Current allFormData:", allFormData.ApplicantProfileRef);
    switch (currentStep) {
      case 1:
        return (
          <SignUpForm
            initialData={initialData}
            onNext={handleNextStep}
            setGender={setGender}
            updateFormData={updateFormData}
            allData={allFormData}
            savedData={allFormData.ApplicantProfileRef || {}}
            children={allFormData.children || []}
            isEdit={isEdit}
          />
        );
      case 2:
        return (
          <EducationForm
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            allData={allFormData}
            setAllFormData={setAllFormData}
            isEdit={isEdit}
            savedData={allFormData.ApplicantEduacationalRef || {}}
          />
        );
      case 3:
        return (
          <ContactForm
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            savedData={allFormData.ApplicantContactRef || {}}
          />
        );
      case 4:
        return (
          <FileInput
            handlePreviousStep={handlePreviousStep}
            onNext={handleNextStep}
            updateFormData={updateFormData}
            savedData={allFormData.ApplicantRecordRef || {}}
            setAllFormData={setAllFormData}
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
            savedData={allFormData.ApplicantRecordRef || {}}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="stepper-container">
      {isLoading ? (
        <div className="loading-spinner mt-5">
          <Spinner animation="border" role="status" />
        </div>
      ) : varifyData?.FullName ? (
        <>
          {/* <div className="stepper">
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
          <div className="step-content">{renderContent()}</div> */}
           <div className="not-found-container">
  
           <h4 className="not-found"> ثبت نام شما نهایی شده است ، امکان ویرایش حساب کاربری خود را ندارید در صورت نیاز به ویرایش اطلاعات در تاریخ مقرر که اطلاع رسانی خواهد شد، به سایت مراجعه نمایید.</h4>

</div> 

          {/* Your full UI with varifyData here */}
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
};

export default CompletedForm;
