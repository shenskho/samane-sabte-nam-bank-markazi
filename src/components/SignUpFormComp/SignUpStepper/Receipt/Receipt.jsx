import React, { useCallback, useEffect, useState } from "react";
import { Container, Row, Col, Card, Image } from "react-bootstrap";
import "./Receipt.scss";
import "bootstrap/dist/css/bootstrap.min.css";
import { api } from "../../../../apiService";
import { Link, useNavigate } from "react-router";
import { useSearchParams } from "react-router-dom";
import { color } from "motion-dom";
import Swal from "sweetalert2";
// import logo3 from '../../../../../build/assets/images/logo3.png'

const Receipt = () => {
  const navigate = useNavigate();
  const [varifyData, SetvarifyData] = useState([]);

  const [isReadyToPrint, setIsReadyToPrint] = useState(false);
  const [searchParams] = useSearchParams();

  const transId = searchParams.get("trans_id");
  const idGet = searchParams.get("id_get");
  const factorId = searchParams.get("factorId");

  useEffect(() => {
    if (varifyData?.FullName) {
      setIsReadyToPrint(true);
    }
  }, [varifyData]);
  const handlePrint = () => {
    setTimeout(() => {
      window.print();
    }, 100); // 100ms delay to let DOM update
  };
  const VarifyPayment = async () => {
    // Check if the URL contains "Authority" as a query parameter
    const authority = searchParams.get("Authority");
    if (authority) {
      // You can handle the Authority parameter here if needed
      try {
        const resoponse = await api.post(
          "payment/verify",
          {
            Authority: authority,
            factorId: searchParams.get("factor")
          },
          {
            headers: {
              DEBUG: true,
              UI: true,
              "Content-Type": "application/json",
              Authorization: localStorage.getItem("RayanToken"),
            },
          }
        );
        console.log(resoponse);
        if (resoponse.data?.Status === 200) {
          console.log(resoponse.data);
          SetvarifyData(resoponse.data.ResultInfo);
        }
      } catch (error) {
        console.log(error);
        if (error.status === 400 && error.status === 400) {
          Swal.fire({
            title: "پرداخت ناموفق!",
            text: "مبلغ کسر شده از حساب تا 72 ساعت به حساب مبدا برگشت داده می شود . درصورت عدم بازگشت مبلغ، ازطریق بانک مبدا پیگیری بفرمایید",
            icon: "warning",
            showCancelButton: false,
            confirmButtonText: "متوجه شدم",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate("/");
            }
          });
        }
        // SetvarifyData(error.response.data.ResultInfo)
      }
    } else {
      try {
        const resoponse = await api.post(
          "payment/verify",
          {
            trans_id: transId,
            id_get: idGet,
            factor_id: factorId,
          },
          {
            headers: {
              DEBUG: true,
              UI: true,
              "Content-Type": "application/json",
              Authorization: localStorage.getItem("RayanToken"),
            },
          }
        );
        console.log(resoponse);
        if (resoponse.data?.Status === 200) {
          console.log(resoponse.data);
          SetvarifyData(resoponse.data.ResultInfo);
        }
      } catch (error) {
        console.log(error);
        if (error.status === 400 && error.status === 400) {
          Swal.fire({
            title: "پرداخت ناموفق!",
            text: "مبلغ کسر شده از حساب تا 72 ساعت به حساب مبدا برگشت داده می شود . درصورت عدم بازگشت مبلغ، ازطریق بانک مبدا پیگیری بفرمایید",
            icon: "warning",
            showCancelButton: false,
            confirmButtonText: "متوجه شدم",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate("/");
            }
          });
        }
        // SetvarifyData(error.response.data.ResultInfo)
      }
    }
  };

  useEffect(() => {
    if (varifyData?.FullName) {
      setIsReadyToPrint(true);
      // Uncomment this to auto-print:
      // handlePrint();
    }
  }, [varifyData]);
  useEffect(() => {
    VarifyPayment();
  }, []);
  // useEffect(() => {
  //   SetvarifyData({
  //     "TXC": "880001000143",
  //     "IDGET": "30376317",
  //     "TRANSID": "30382417",
  //     "ExamPrice": "10000.00",
  //     "PayDate": "1404/05/12",
  //     "PayTime": "2025-08-03T19:27:56.293576Z",
  //     "ExamTitle": "تست بانک مرکزی 2",
  //     "ExecutiveBodyTitle": "بانک مرکزی جمهوری اسلامی ایران",
  //     "JobField": "مدیریت بانکداری",
  //     "Grade": "کارشناسی",
  //     "JobPlace": "مشاغل تخصصی بانک مرکزی",
  //     "Quota": "آزاد",
  //     "Educational": "مدیریت بانکداری - کارشناسی",
  //     "ExamLocation": "آذربايجان شرقي",
  //     "Organizer": "شرکت تعاونی پژوهشگران رایانگان فردیس",
  //     "Native": "بومی",
  //     "BirthDate": "1376/05/05",
  //     "BirthPlace": "نهبندان",
  //     "FullName": "ایمان الهیاری راد",
  //     "FatherName": "محمدرضا",
  //     "MarriageType": "متاهل",
  //     "ChildCount": "2",
  //     "GenderType": "مرد",
  //     "IdNumber": "0169834077",
  //     "NationalCode": "0169834077",
  //     "GraduatedDate": "1404/05/12",
  //     "Religion": "اسلام(حنبلی)",
  //     "EducationalAverage": 12.12,
  //     "Disability": null,
  //     "NeedsSecretary": "ندارد",
  //     "PhoneNumber": "09108589643",
  //     "PhoneNumberEmergency": "09360541766",
  //     "PostalCode": "3187699521",
  //     "PostalAddress": "رر زرلذ",
  //     "PersonalImage": "upload_688f9dc0c4bb48.85279513"
  //   })
  // }, [])

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const resoponse = await api.get(
  //         `applicant/${localStorage.getItem("Apllicant")}`,
  //         {
  //           headers: { DEBUG: true, UI: true },
  //         }
  //       );

  //       if (resoponse.data?.Status === 200) {
  //         console.log(resoponse.data.Result);
  //         const field = await api.get(
  //           `joblocation/joblocations?exam=${exam.ExamId}`,
  //           {
  //             headers: { DEBUG: true, UI: true, Authorization: localStorage.RayanToken}, //iman
  //           }
  //         );
  //         console.log("sadsafhewrwer", );
  //         Setjoblocation(field.data.Result[0])
  //         SetProfileContent(resoponse.data.Result.ApplicantProfileRef);
  //         SeteduCntent(resoponse.data.Result.ApplicantEduacationalRef);
  //         SetlocationContent(resoponse.data.Result.ApplicantContactRef);
  //         SetRecord(resoponse.data.Result.ApplicantRecordRef);
  //       }
  //     } catch (err) {
  //       console.error("Error fetching education data:", err);
  //     } finally {
  //     }
  //   };
  //   fetchData();
  // }, []);

  const formatToPersian = (number) => {
    return new Intl.NumberFormat("fa-IR").format(number) + "ریال";
  };

  return (
    <Container fluid className="receipt-modal">
      <Container className="mt-3 Receipt-card-body position-relative">
        {/* دکمه ضربدر */}
        {/* <button className="close-btn" onClick={onClose}>
          &times;
        </button> */}
        {console.log("asdasdasd", isReadyToPrint)}
        {isReadyToPrint === false ? (
          <Row className="card-title-red">
            <h4>پرداخت ناموفق</h4>
          </Row>
        ) : (
          <>
            <Row className="card-title">
              <h4 className="color-white">رسید ثبت نام داوطلب</h4>
            </Row>

            <Card className="header-card">
              <Card.Body>
                <Row className="headerRow">
                  <Col>
                    <Row className="d-flex justify-content-center">
                      <div className="applicant-code mt-3">
                        <img src="/assets/images/bank-logo.png" width="100" />
                      </div>
                    </Row>
                  </Col>
                  <Col>
                    <Row>
                      <div className="applicant-code mt-3 d-flex justify-content-center">
                        <img src="/assets/images/logo3.png" width="145" />
                      </div>
                    </Row>
                  </Col>
                  <Col>
                    <Row className="d-flex justify-content-center ">
                      <div className="personal-img-div text-left">
                        {varifyData?.PersonalImage ? (
                          <Image
                            src={`https://api.iranrtc.com/api/file/user/${varifyData?.PersonalImage}`}
                            alt=" عکس داوطلب"
                            fluid
                            // pixels
                            style={{
                              width: "100px",

                              objectFit: "cover", // keeps aspect ratio without stretching
                              // optional: makes it circular
                            }}
                            className="resid-person-image"
                          />
                        ) : (
                          <Image
                            src={`https://api.iranrtc.com/files/user/}`}
                            alt="personal photo"
                            fluid
                          />
                        )}
                      </div>
                    </Row>
                  </Col>
                  <Col lg={12} className="d-flex justify-content-center mt-2">
                    <h4 style={{ color: "#595959" }}>
                      مرکز آزمون استخدامی دستگاه های اجرایی کشور
                    </h4>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Row className="info-div-col personalInfo">
              <Col md={4} className="info-div">
                <div className="mt-1">
                  نام و نام خانوادگی :{" "}
                  <span className="resid-content">{varifyData?.FullName}</span>
                </div>
                <div className="mt-1">
                  <label>
                    کد ملی:{" "}
                    <span className="resid-content">
                      {varifyData?.NationalCode}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    جنسیت:{" "}
                    <span className="resid-content">
                      {varifyData?.GenderType}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    تاریخ تولد:{" "}
                    <span className="resid-content">
                      {varifyData?.BirthDate}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    شماره شناسنامه:{" "}
                    <span className="resid-content">
                      {varifyData?.IdNumber}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    دین :{" "}
                    <span className="resid-content">
                      {varifyData?.Religion}
                    </span>
                  </label>
                </div>
              </Col>

              <Col md={4} className="info-div">
                <div className="mt-1">
                  <label>
                    نوع سهمیه ثبت نامی:{" "}
                    <span className="resid-content">{varifyData?.Quota}</span>
                  </label>
                </div>
                {/* <div className="mt-1">
                       <label>
                         وضعیت ایثارگری: <span>{varifyData?.ProfileMobileNumber}</span>
                       </label>
                     </div> */}

                <div className="mt-1">
                  <label>
                    وضعیت تاهل:{" "}
                    <span className="resid-content">
                      {varifyData?.MarriageType}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    مقطع تحصیلی:{" "}
                    <span className="resid-content">{varifyData?.Grade}</span>
                  </label>
                </div>

                <div className="mt-1">
                  <label>
                    رشته تحصیلی و گرایش:{" "}
                    <span className="resid-content">
                      {varifyData?.Educational}
                    </span>
                  </label>
                </div>
              </Col>

              <Col md={4} className="info-div">
                <div className="mt-1">
                  <label>
                    تاریخ فارغ التحصیلی:{" "}
                    <span className="resid-content">
                      {varifyData?.GraduatedDate}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    معدل مدرک تحصیلی ثبت نامی :{" "}
                    <span className="resid-content">
                      {varifyData?.EducationalAverage}
                    </span>
                  </label>
                </div>

                <div className="mt-1">
                  <label>
                    نیازمند منشی:{" "}
                    <span className="wrap-text resid-content">
                      {varifyData?.NeedsSecretary}
                    </span>
                  </label>
                </div>
                <div className="mt-1">
                  <label>
                    معلولیت :{" "}
                    <span className="resid-content">
                      {varifyData?.Disability === null
                        ? "-"
                        : varifyData?.Disability}
                    </span>
                  </label>
                </div>
              </Col>
            </Row>
            <div className="info-div-col">
              <Row>
                <Col md={6} className="info-div">
                  <div className="mt-1">
                    <label>
                      دستگاه اجرایی:{" "}
                      <span className="wrap-text resid-content">
                        {varifyData?.ExecutiveBodyTitle}
                      </span>
                    </label>
                  </div>
                  <div className="mt-1">
                    <label>
                      شغل مورد تقاضا:{" "}
                      <span className="wrap-text resid-content">
                        {varifyData?.JobField}
                      </span>
                    </label>
                  </div>
                  <div className="mt-1">
                    <label>
                      محل مورد تقاضا:{" "}
                      <span className="wrap-text resid-content">
                        {varifyData?.JobPlace}
                      </span>
                    </label>
                  </div>
                  <div className="mt-1">
                    <label>
                      سهمیه بومی:{" "}
                      <span className="wrap-text resid-content">
                        {varifyData?.Native}
                      </span>
                    </label>
                  </div>

                  {varifyData?.RecordQuranMemorizer === "Y" ? (
                    <div className="mt-1">
                      <label>
                        <span className="wrap-text resid-content">
                          حافظ قرآن کریم{" "}
                        </span>{" "}
                      </label>{" "}
                    </div>
                  ) : (
                    <></>
                  )}

                  {/* <div className="mt-1">
                             <label>
                               سهمیه :{" "}
                               {varifyData?.QuotaMessage ? (
                                 <span className="wrap-text resid-content">
                                   {" "}
                                   {varifyData.QuotaMessage}{" "}
                                 </span>
                               ) : (
                                 <></>
                               )}
                             </label>
                           </div> */}
                </Col>
              </Row>

              {/* <Row>
                         <Col md={4} className="info-div">
                           <div className="mt-1">
                             <label>
                               نام آزمون: <span>{exam?.ExamName}</span>
                             </label>
                           </div>
                         </Col>
                       </Row> */}
            </div>
            <div className="info-div-col">
              {/* <Row>
                         <small>
                           مبلغ پرداخت شده: <span>  {formatToPersian(exam?.ExamPrice)} ریال </span>
                         </small>
                       </Row> */}
              <Row>
                <label className="mt-1">
                  مبلغ پرداخت شده:{" "}
                  <span>
                    {formatToPersian(varifyData?.ExamPrice) + "(ریال)"}
                  </span>
                </label>
                <label className="mt-1">
                  کد رهگیری پرداخت : <span>{varifyData?.TRANSID}</span>
                </label>
                <label className="mt-1">
                  تاریخ پرداخت: <span>{varifyData?.PayDate}</span>
                </label>
              </Row>
            </div>
          </>
        )}
        {isReadyToPrint && (
          <div className="text-center mt-4">
            <button className="printBtn" onClick={handlePrint}>
              چاپ رسید
            </button>
          </div>
        )}
      </Container>
      {/* {isReadyToPrint && (
        <button onClick={handlePrint}>چاپ رسید</button>
      )} */}
      <Link className="backBtnLink" to="/">
        <button className="backBtn">بازگشت به صفحه اصلی</button>{" "}
      </Link>
    </Container>
  );
};

export default Receipt;
