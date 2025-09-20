import React, { useEffect, useState, useRef } from "react";
import "./MyExams.scss";
import { Container, Row, Col, Card, Image, Spinner } from "react-bootstrap";
import MyExamsMobile from "./MyExamsMobile/MyExamsMobile";
import { examData } from "./data";
import ExamsAnnounces from "./ExamsAnnounces/ExamsAnnounces";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import { api } from "../../../apiService";
import Swal from "sweetalert2";
import { useAuth } from "../../../AuthContext";
import { useNavigate } from "react-router";
const MyExams = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [varifyData, SetvarifyData] = useState(null);
  const [isReadyToPrint, setIsReadyToPrint] = useState(false);

  const formatToPersian = (number) => {
    return new Intl.NumberFormat("fa-IR").format(number);
  };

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

  useEffect(() => {
    getpreregister();
  }, []);

  const handlePrint = () => {
    setTimeout(() => {
      window.print();
    }, 100); // Give time for DOM updates
  };

  useEffect(() => {
    if (varifyData?.FullName) {
      setIsReadyToPrint(true);
      // Uncomment this to auto-print:
      // handlePrint();
    }
  }, [varifyData]);
  return (
    <div className="exam-list">
      {varifyData?.FullName ? (
        <>
          {/* <h2>آزمون‌های ثبت‌نام‌شده</h2> */}

          <Container fluid className="receipt-modal">
            <Container className="mt-3 Receipt-card-body position-relative">
              {/* دکمه ضربدر */}
              {/* <button className="close-btn" onClick={onClose}>
            &times;
          </button> */}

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
                    <span className="resid-content">
                      {varifyData?.FullName}
                    </span>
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
            </Container>
          </Container>
          {isReadyToPrint && (
            <div className="text-center mt-4">
              <button className="printBtn" onClick={handlePrint}>
                چاپ رسید
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="not-found-container">
          {isLoading ? (
            <div className="loading-spinner">
              <Spinner animation="border" role="status" />
            </div>
          ) : varifyData?.FullName ? (
            <>{/* Your full UI with varifyData here */}</>
          ) : (
            <h4 className="not-found">هیچ آزمونی برای شما ثبت نشده است!</h4>
          )}
        </div>
      )}

      {/* <div className="exam-selection">
          <label htmlFor="exam-select">انتخاب آزمون:</label>
          <select
            id="exam-select"
            value={selectedExam}
            onChange={(event) => setSelectedExam(event.target.value)}
            className="exam-select"
          >
            <option value="" disabled>
              آزمون مورد نظر را انتخاب کنید
            </option>
            {examData.map((exam) => (
              <option key={exam.examName} value={exam.examName}>
                {exam.examName}
              </option>
            ))}
          </select>
        </div>
        <div className="exam-table-container">
          <table>
            <thead>
              <tr>
                <th>ردیف</th>
                <th>عنوان</th>
                <th>تاریخ</th>
                <th>وضعیت فعالیت</th>
                <th>نمره</th>
                <th>درصد از کل</th>
                <th>وضعیت داوطلب</th>
              </tr>
            </thead>
            <tbody>
              {selectedExamData?.exams.map((exam, index) => (
                <tr key={exam.id}>
                  <td>{index + 1}</td>
                  <td>{exam.category}</td>
                  <td>{exam.date}</td>
                  <td className={`status ${exam.status}`}>{exam.status}</td>
                  <td>{exam.score}</td>
                  <td>{exam.percentage}</td>
                  <td
                    className={`result ${
                      exam.candidateStatus === "قبول شده"
                        ? "pass"
                        : exam.candidateStatus === "مردود"
                        ? "failed"
                        : "absent"
                    }`}
                  >
                    {exam.candidateStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <TransitionGroup>
        {selectedExam && (
          <CSSTransition
            key={selectedExam}
            timeout={500}
            classNames="fade"
            nodeRef={announceRef}
          >
            <div ref={announceRef}>
              <ExamsAnnounces
                announcements={selectedExamData?.announcements || []}
                examData={selectedExamData} // پاس دادن کل دیتای آزمون
              />
            </div>
          </CSSTransition>
        )}
      </TransitionGroup> */}
    </div>
  );
};

export default MyExams;
