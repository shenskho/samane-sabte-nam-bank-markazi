import React, { useEffect, useState } from "react";
import "./FinalConfirmation.scss";
import Receipt from "../../SignUpFormComp/SignUpStepper/Receipt/Receipt";
import { api } from "../../../apiService";
import jalaali from "jalaali-js";
import { useAuth } from "../../../AuthContext";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
const FinalConfirmation = ({ handlePreviousStep, preRegisterData, ExamID }) => {
  const navigate = useNavigate()
  const { user, logout } = useAuth();
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [detailsTerms, setdetailsTerms] = useState(false);
    const [priceTerms, setpriceTerms] = useState(false);
  const [agreeInfo, setAgreeInfo] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [exam, SetExsam] = useState([]);


  
  const isDisabled = !(agreeTerms && agreeInfo && detailsTerms && priceTerms);

  useEffect(() => {
    const getExamData = async () => {
      try {
        const resoponse = await api.get(`exam/${ExamID}`, {
          headers: { DEBUG: true, UI: true },
        });

        if (resoponse.data.Status === 200) {
          SetExsam(resoponse.data.Result);
        }
      } catch (error) {
        console.log(error);
      }
    };
    getExamData();
  }, []);

  const getJalaliDate = () => {
    const now = new Date();
    const { jy, jm, jd } = jalaali.toJalaali(now);

    // Pad month and day with leading zero if needed
    const month = jm < 10 ? `0${jm}` : jm;
    const day = jd < 10 ? `0${jd}` : jd;

    return `${jy}/${month}/${day}`;
  };
  const handlePaymentClick = async (e) => {


    Swal.fire({
          title: '<h4 class="color-red">*هشدار*</h4>',
          text: "با پرداخت مبلغ و ثبت نام قطعی موافق هستم",
          
          showCancelButton: true,
        
          confirmButtonText: "پرداخت",
          cancelButtonText:"ویرایش ثبت نام"
            
        }).then( async(result) => {
          if (result.isConfirmed) {
            // navigate("/")



  console.log(exam);

    console.log(preRegisterData);

    const examId = localStorage.getItem("ExamId");
    const applicantId = localStorage.getItem("Apllicant"); // fixed typo again

    if (!examId) {
      console.error("ExamId not found in localStorage");
    } else if (!applicantId) {
      console.error("Applicant not found in localStorage");
    } else {

    }

    try {
      //Msut wait for PreRegisterTXC changes - IMAN
      const convertedParam = "";
      const resoponse = await api.post(
        "preregister",
        {
          PreRegisterId: 0,
          PreRegisterSelectedProvince: preRegisterData.PreRegisterSelectedProvince,
          PreRegisterJobRef: preRegisterData.PreRegisterJobLocationRef.id,
          PreRegisterExamRef: localStorage.getItem("ExamId"),
          PreRegisterTXC: "", //iman
          PreRegisterNative: preRegisterData.PreRegisterNative,
          PreRegisterNativeDocument:
            preRegisterData.PreRegisterNativeDocument || null,
          PreRegisterJobLocationRef:
            preRegisterData.PreRegisterJobLocationRef.code,
          PreRegisterPayDate: getJalaliDate(),
          PreRegisterApplicantRef: localStorage.getItem("Apllicant"),
          PreRegisterZoneRef: null,
          PreRegisterSelectedProvincePriority:null
          //  preRegisterData.PreRegisterSelectedSecoundProvince
        },
        {
          headers: {
            DEBUG: true,
            UI: true,
            Authorization: localStorage.getItem("RayanToken"),
          },
        }
      );
      console.log("مشنستیمنشتسمنیتresoponse", resoponse.data?.Status);
      let targetValue = e.target.parentElement.parentElement.querySelector("input[name='payment']").value;
      if (resoponse.data?.Status === 200) {
        console.log(resoponse.data);

        const payment = await api.post(
          "payment/pay",
          {
            ExamID: parseInt(examId),
            ApplicantID: parseInt(applicantId),
            Panel: targetValue
          },
          {
            headers: {
              Authorization: localStorage.getItem("RayanToken"),
              'Content-Type': 'application/json'
            },
          }

        );
        if (payment.data.Status === 200) {
          window.open(payment.data.PayUrl, "_blank");
        }


      } else if (resoponse.data?.Status === 400) {
        const payment = await api.post("auth/logout", {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
          },
        });
        if (payment.status === 200) {
          const payment = await api.post(
            "payment/pay",
            {
              ExamID: parseInt(examId),
              ApplicantID: parseInt(applicantId),
            },
            {
              headers: {
                Authorization: localStorage.getItem("RayanToken"),
                'Content-Type': 'application/json'
              },
            }

          );
          if (payment.data.Status === 200) {
            window.open(payment.data.PayUrl, "_blank");
          }
        }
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
              window.location.reload();
            }else{
logout();
            window.location.reload();
            }

          });
        }
      }
    }







            
          } else {
           handlePreviousStep(true)
          }

        });

  






  };

  const closeModal = () => {
    setIsModalOpen(false);
  };
  const formatToPersian = (number) => {
    return new Intl.NumberFormat("fa-IR").format(number);
  };
  return (
    <>
      <div className="exam-payment-form">
        <div className="examPaymenTitle">
          <h1>تأیید نهایی و پرداخت</h1>
        </div>
        <div className="exam-info">
          <h2>
            عنوان آزمون:
            <span>{exam?.ExamName}</span>
          </h2>
          <h2>
            هزینه ثبت‌نام در آزمون:{" "}
            <span> {formatToPersian(exam?.ExamPrice)} ریال </span>
          </h2>
        </div>
        <div className="checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={agreeInfo}
              onChange={() => setAgreeInfo(!agreeInfo)}
            />
            مشخصات، شغل محل و نام آزمون را تأیید می‌کنم.
          </label>
          <label className="sec AgreeTerms">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={() => setAgreeTerms(!agreeTerms)}
            />
            قوانین و مقررات و مفاد در دفترچه آزمون را مطالعه کرده‌ام و مورد پذیرش
            اینجانب است.
            <a href={
              exam.booklets
                ?
                `https://api.iranrtc.com/api/file/user/${exam.booklets[0].upload?.UploadUniqueID}`
                :
                null

            } target="_blank" download className="bookletDownload">
              (دانلود دفترچه آزمون)
            </a>
          </label>
          <label className="sec AgreeTerms">
            <input
              type="checkbox"
              checked={detailsTerms}
              style={{ marginTop: '-5px' }}
              onChange={() => setdetailsTerms(!detailsTerms)} />

            هر داوطلب در یک آزمون استخدامی صرفاً یک بار میتواند ثبت نام نماید و پس از ثبت نام تحت هر شرایطی امکان ویرایش وجود ندارد.  رسید پرداخت در حساب کاربری شما قابل مشاهده می باشد.

          </label>

         <label className="sec AgreeTerms">
            <input
              type="checkbox"
              checked={priceTerms}
              
              onChange={() => setpriceTerms(!priceTerms)} />
مبلغ ۵۱۲.۰۰۰ تومان بابت ثبت نام در آزمون استخدامی بعلاوه مبلغ ۱۴.۰۰۰ تومان هزینه ارسال پیامک های اطلاع رسانی
          </label>

    
        </div>
        <div className="payment-method">
          <p className="payment-method-Title">روش پرداخت:</p>
          <label>
            <div className="rightPart">
              <img src="/assets/images/bitpaylogo.svg" width="150" alt="" />
              <div className="paymentMethodDesc">
                <p>پرداخت آنلاین</p>
                <span> بیت پی</span>
              </div>
            </div>
            <input
              type="radio"
              name="asasddas"
              value={false}
              disabled={true}
            />
          </label>
          <label>
            <div className="rightPart">
              <img src="/assets/images/zarinpal-logo.svg" width="150" alt="" />
              <div className="paymentMethodDesc">
                <p>پرداخت آنلاین</p>
                <span>زرین پال</span>
              </div>
            </div>
            <input
              type="radio"
              name="payment"
              value="zarinpal"
              // checked={paymentMethod === "zarinpal"}
              checked={true}
              onChange={() => setPaymentMethod("zarinpal")}
            />
          </label>
          <label>
            <div className="rightPart">
              <img src="/assets/images/pec-logo-new.png" width="150" alt="" />
              <div className="paymentMethodDesc">
                <p>پرداخت آنلاین</p>
                <span> تجارت الکترونیک پارسیان تاپ</span>
              </div>
            </div>
            <input
              type="radio"
              name="asasddas"
              value={false}
              disabled={true}
            />
          </label>
        </div>
        <div className="exam-paymentBtns">
          <button className="submit-button" onClick={handlePreviousStep}>
            مرحله قبل
          </button>
          <button
            className={`submit-button ${isDisabled ? "disabled-button" : ""}`}
            disabled={isDisabled}
            onClick={handlePaymentClick}
          >
            پرداخت
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fc-modal-overlay" onClick={closeModal}>
          <div
            className="fc-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <Receipt exam={exam} onClose={closeModal} />
          </div>
        </div>
      )}
    </>
  );
};

export default FinalConfirmation;
