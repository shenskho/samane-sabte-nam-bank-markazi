import React, { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom"; // برای خواندن query parameters
import SelectRegion from "./RegistrationCompSteps/SelectRegion";
import FinalConfirmation from "./RegistrationCompSteps/FinalConfirmation";
import "./RegistrationComp.scss";
import JobLocSelect from "./RegistrationCompSteps/JobLocSelect";
import ConfirmInfo from "./RegistrationCompSteps/ConfirmInfo";
import ExamLocation from "./RegistrationCompSteps/ExamLocation";
import Receipt from "../SignUpFormComp/SignUpStepper/Receipt/Receipt";
import { api } from "../../apiService";
import Swal from "sweetalert2";
import { useAuth } from "../../AuthContext";

const RegistrationComp = () => {
  const { logout } = useAuth();
  const location = useLocation();
  const ExamID = location.state.examId;
  const queryParams = new URLSearchParams(location.search);
  const fromExam = queryParams.get("from") === "exam";
  const examId = queryParams.get("examId");
  console.log("asdasdassssssssssssssssssssssssssssss", ExamID);

  const [currentStep, setCurrentStep] = useState(fromExam ? 2 : 1);
  const [showModal, setShowModal] = useState(false);
  const [gender, setGender] = useState(null);
  const persianNumbers = ["۱", "۲", "۳", "۴", "۵"];
  const [preRegisterData, SetpreRegisterData] = useState([]);


  const keepData = (steapData, steapkey) => {
    SetpreRegisterData({ ...preRegisterData, [steapkey]: steapData });
  };
  const GetPreRegsiterData = async () => {
    try {
      const response = await api.get(`/preregister`, {
        headers: {
          DEBUG: true,
          UI: true,
          Authorization: localStorage.getItem("RayanToken"),
          // NOCACHE: true,
        },
      });

      if (response.data.Status === 200) {
        console.log("preRegisterData", response);
       SetpreRegisterData(response.data.Result[0])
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
      console.error("خطا در دریافت اطلاعات آزمون:", err);
    }
  };

  useEffect(() => {
    GetPreRegsiterData();
  }, []);

  const steps = ["انتخاب شغل محل", "وضعیت محل آزمون ", "وضعیت محل سکونت"];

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
    setShowModal(true);
    setTimeout(() => {
      setShowModal(false);
    }, 3000);
  };

  const renderContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <JobLocSelect
            keepData={keepData}
            onNext={handleNextStep}
            setGender={setGender}
            preRegisterData={preRegisterData.PreRegisterJobLocationRef}
          />
        );
      case 2:
        return (
          <ExamLocation
            onNext={handleNextStep}
            handlePreviousStep={handlePreviousStep}
            keepData={keepData}
             preRegisterData={preRegisterData.PreRegisterSelectedProvince}
          />
        );
      case 3:
        return (
          <SelectRegion
            onNext={handleNextStep}
            handlePreviousStep={handlePreviousStep}
            keepData={keepData}
             preRegisterData={preRegisterData}
          />
        );
      // case 4:
      //   return (
      //     <ConfirmInfo
      //       onNext={handleNextStep}
      //       handlePreviousStep={handlePreviousStep}
      //       keepData={keepData}
      //     />
      //   );
      // case 5:
      //   return (
      //     <FinalConfirmation
      //       onFinalSubmit={handleFinalSubmit}
      //       handlePreviousStep={handlePreviousStep}
      //       gender={gender}
      //       preRegisterData={preRegisterData}
      //        ExamID={ExamID}
      //     />
      //   );
      default:
        return null;
    }
  };

  return (
    <div className="registration-stepper-container">
      <div className="registration-stepper">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`registration-step ${
              index + 1 <= currentStep ? "active" : ""
            }`}
          >
            <div className="registration-step-number">
              {persianNumbers[index]}
            </div>
            <div className="registration-step-label">{step}</div>
          </div>
        ))}
      </div>
      <div className="registration-step-content">{renderContent()}</div>
      {showModal && (
        <div className="registration-modal-overlay">
          <div className="registration-modal-content">
            <Receipt />
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrationComp;
