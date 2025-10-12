
import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Image,
  Spinner,
  Table,
} from "react-bootstrap";
import "./index.scss";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import html2pdf from "html2pdf.js";

const Receipt = () => {
  const [varifyData, SetvarifyData] = useState(null);
  const [loading, setLoading] = useState(true); ///////////////////be  true for publish
  const [personalImage, setPersonalImage] = useState("");
  const [ErrorMessage, setErrorMessage] = useState(
    "  در حال حاضر شما در هیچ آزمونی ثبت نام نکرده اید!"
  );

  const handleExportPDF = () => {
    const element = document.getElementById("receipt-content");

    // فقط برای PDF سایز رو قفل می‌کنیم
    element.style.width = "210mm";
    element.style.minHeight = "297mm";
    element.style.margin = "0 auto";
    element.style.background = "white";
    element.style.padding = "2mm";
    element.style.boxSizing = "border-box";

    const opt = {
      margin: 0,
      filename: "کارنامه.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf()
      .from(element)
      .set(opt)
      .save()
      .then(() => {
        // برگردوندن استایل بعد از خروجی
        element.style.width = "";
        element.style.minHeight = "";
        element.style.margin = "";
        element.style.background = "";
        element.style.padding = "";
        element.style.boxSizing = "";
      });
  };

  const getApplicantCard = async (nationalCode, applicantId) => {
    setLoading(true);
    try {
      const response = await axios.get(
        // Report/get-report-card-html-data?applicantId=11815&nationalCode=0311588189
        `https://cardapi.iranrtc.ir/api/v1/Report/get-report-card-html-data?applicantId=${applicantId}&nationalCode=${nationalCode}`,
        {
          headers: {
            Accept: "*/*",
            Language: 1,
          },
        }
      );

      console.log(response?.data?.result);

      SetvarifyData(response?.data?.result);
      setLoading(false); // دیتا لود شد
    } catch (e) {
      console.error("Error fetching applicant card:", e);
      setErrorMessage(e.response.data.message);
    } finally {
      setLoading(false); // دیتا لود شد
    }
  };

  useEffect(() => {
    const userdata = localStorage.getItem("user");

    if (userdata) {
      const parsed = JSON.parse(userdata);

      const nationalCode = parsed?.UserInfo?.UserNationalCode;
      const applicantId = parsed?.UserInfo?.UserApplicantRef;
      getApplicantCard(nationalCode, applicantId);
    }
  }, []);

  useEffect(() => {
    if (varifyData?.personalImageUrl) {
      fetch(varifyData.personalImageUrl)
        .then((res) => res.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.onloadend = () => setPersonalImage(reader.result); // Base64
          reader.readAsDataURL(blob);
        });
    }
  }, [varifyData]);
  // console.log("aaaaaaaaaaa", varifyData.length === 0);
    if (loading) {
      return (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <Spinner animation="border" role="status" variant="primary">
            <span className="visually-hidden">در حال بارگذاری...</span>
          </Spinner>
        </div>
      );
    } else if (varifyData?.length === 0) {
      return (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <h4 className="not-found">
          {ErrorMessage}
       
          </h4>
        </div>
      );
    } else
  return (
    <Container fluid className="receipt-modal  ">
      <div id="receipt-content">
        <Container className=" cart-card-body position-relative mt-05 ">
          <Card className="header-card">
            <Card.Body>
              <Row className="headerRow">
                <Col>
                  <Row className="d-flex justify-content-center">
                    <div className="applicant-code ">
                      <img src="/assets/images/logo3.png" width="145" />
                    </div>
                  </Row>
                </Col>
                <Col className="d-flex justify-content-center ">
                  {" "}
                  <strong className="text-center exam-title-caption">
                    کارنامه اعلام نتایج آزمون
                  </strong>
                </Col>
                <Col>
                  <Row className="d-flex justify-content-center">
                    <div className="personal-img-div text-left position-relative">
                      <Image
                        src={personalImage}
                        alt="عکس داوطلب"
                        fluid
                        style={{
                          width: "100px",
                          objectFit: "cover",
                        }}
                        className="resid-person-image"
                      />

                      {/* لوگو روی عکس */}
                      <img
                        src="/assets/images/single-logo.png"
                        width="45"
                        alt="لوگو"
                        style={{
                          position: "absolute",
                          bottom: "-12px",
                          left: "70px",
                          // ,
                          //   transform: "rotate(45deg)"
                        }}
                      />
                    </div>
                  </Row>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Row className=" border-bottom mb-05 pb-05">
            <Col lg={12} md={12} xs={12} className="border-bottom ">
              اطلاعات داوطلب
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                شماره داوطلبی :
                <span className="content-value">
                  {varifyData?.candidateInfo?.candidateId ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                نام و نام خانوادگی :
                <span className="content-value">
                  {varifyData?.candidateInfo
                    ? `${varifyData.candidateInfo.firstname} ${varifyData.candidateInfo.lastname}`
                    : "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                نام پدر :
                <span className="content-value">
                  {varifyData?.candidateInfo?.fatherName ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                کد ملی :
                <span className="content-value">
                  {varifyData?.candidateInfo?.nationalCode ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                جنسیت :
                <span className="content-value">
                  {varifyData?.candidateInfo?.genderType === 1
                    ? "مرد"
                    : varifyData?.candidateInfo?.genderType === 2
                    ? "زن"
                    : "-"}
                </span>
              </span>
            </Col>

            {/* <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                معدل :
                <span className="content-value">
                  {varifyData?.candidateInfo?.graduationAverage ?? "-"}
                </span>
              </span>
            </Col> */}

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                مقطع تحصیلی :
                <span className="content-value">
                  {varifyData?.candidateInfo?.educationLevel ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                رشته تحصیلی :
                <span className="content-value">
                  {varifyData?.candidateInfo?.educationFieldName ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                سهمیه ثبت‌نام :
                <span className="content-value">
                  {varifyData?.candidateInfo?.selfDeclaredRegistrationQuota ??
                    "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                سهمیه اختصاصی بررسی مدارک :
                <span className="content-value">
                  {varifyData?.candidateInfo
                    ?.allocatedQuotaForDocumentVerification ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                شغل رشته :
                <span className="content-value">
                  {varifyData?.candidateInfo?.selectedJobName ?? "-"}
                </span>
              </span>
            </Col>

            <Col lg={6} md={6} xs={6} className="mt-05">
              <span className="content-title">
                محل درخواست :
                <span className="content-value">
                  {varifyData?.candidateInfo?.requestedLocation ?? "-"}
                </span>
              </span>
            </Col>


          </Row>

          <Row>
            <Col lg={6} md={6} sm={6}>
              {/* 👇👇 جایگزین اینجا */}
              <h6 className="section-title">عملکرد - دروس عمومی</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "20px" }}>#</th>
                    <th style={{ width: "140px" }} className="tbl-th">
                      نام درس
                    </th>
                    <th className="tbl-th">صحیح</th>
                    <th className="tbl-th">غلط</th>
                    <th className="tbl-th">نزده</th>
                    <th className="tbl-th">نمره </th>
                    <th className="tbl-th"> وزن درس</th>
                  </tr>
                </thead>
                <tbody>
                  {varifyData?.generalExamPerformanceBySubject?.map(
                    (item, idx) => (
                      <tr key={idx}>
                        <td>{item.rowNumber}</td>
                        <td>{item.subjectName}</td>
                        <td>{item.correctCount}</td>
                        <td>{item.wrongCount}</td>
                        <td>{item.blankCount}</td>
                        <td>{item.rawScore}</td>
                        <td>{item.weightedScore}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </Table>
            </Col>
            <Col lg={6} md={6} sm={6}>
              <h6 className="section-title">عملکرد - دروس تخصصی</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "20px" }}>#</th>
                    <th style={{ width: "140px" }} className="tbl-th">
                      نام درس
                    </th>
                    <th className="tbl-th">صحیح</th>
                    <th className="tbl-th">غلط</th>
                    <th className="tbl-th">نزده</th>
                    <th className="tbl-th">نمره </th>
                    <th className="tbl-th">وزن درس </th>
                  </tr>
                </thead>
                <tbody>
                  {varifyData?.specializedGeneralExamPerformanceBySubject?.map(
                    (item, idx) => (
                      <tr key={idx}>
                        <td>{item.rowNumber}</td>
                        <td>{item.subjectName}</td>
                        <td>{item.correctCount}</td>
                        <td>{item.wrongCount}</td>
                        <td>{item.blankCount}</td>
                        <td>{item.rawScore}</td>
                        <td>{item.weightedScore}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </Table>
            </Col>
            <Col lg={12} md={12} xs={12}>
              {/* <h6 className="section-title">عملکرد - دروس تخصصی</h6> */}
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "20px" }}>#</th>
                    <th style={{ width: "70%" }} className="tbl-th">
                      عملکرد کلی
                    </th>
                    <th className="tbl-th">نمره</th>
                  </tr>
                </thead>
                <tbody>
                  {varifyData?.specializedGeneralExamPerformanceBySubject?.map(
                    (item, idx) => (
                      <tr key={idx}>
                        <td>{item.rowNumber}</td>
                        <td style={{ width: "60%" }}>{item.subjectName}</td>
                        <td>{ toper item.correctCount}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </Table>
            </Col>
            <Col lg={12} md={12} xs={12}>
              <fieldset
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "1.5rem 1.5rem 1rem 1.5rem",
                  marginBottom: "1rem",
                  position: "relative",
                }}
              >
                <legend
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    padding: "0 10px",
                    width: "auto",
                    position: "absolute",
                    top: "-0.7em", // متن رو بیار بالا روی خط
                    right: "1rem",
                    background: "#fff", // باعث میشه متن روی خط سفید بیاد
                  }}
                >
                  نتیجه نهایی آزمون کتبی
                </legend>

                <div>
                  <p>
                    {" "}
                    با توجه به نمره مکتسبه،برای طی مرحله بررسی مدارک معرفی می
                    شوید. داوطلب گرامی شما در اعداد سه برابر ظرفیت استخدامی قرار
                    گرفته اید ،به منظور ارائه مدارک و مستندات وتطبیق آنبا
                    اظهارات مندرج در فرم ثبت نامی،از شما دعوت به عمل خواهد آمد
                    .در صورت تطبیق و صحت مدارک ،به مرحله بعد راه یافته و در غیر
                    این صورت یا عدم مراجعه،مردود تلقی می گردید . بدیهی است اطلاع
                    رسانی زمان و مکان ارائه مدارک ازسوی سازمان استخدامی کشور
                    انجام خواهد شد. همچنین مدارک وفرم های مورد نیاز جهت برسی
                    مدارک،در اطلاعیه . اعلام نتایج آزمون کتبی آمده است
                  </p>
                </div>
              </fieldset>
            </Col>
            <Col lg={12} md={12} xs={12}>
              <fieldset
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "1.5rem 1.5rem 1rem 1.5rem",
                  marginBottom: "1rem",
                  position: "relative",
                }}
              >
                <legend
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    padding: "0 10px",
                    width: "auto",
                    position: "absolute",
                    top: "-0.7em", // متن رو بیار بالا روی خط
                    right: "1rem",
                    background: "#fff", // باعث میشه متن روی خط سفید بیاد
                  }}
                >
                  توضیحات
                </legend>

               
                  <ul className="ul-rtl-left-bullets">
                    <p>
                      این کارنامه صرفا جهت اطلاع داوطلب صادر گردیده و هیچگونه
                      حقی برای استخدام فرد ایجاد نمی کند.
                    </p>
                    <p>
                      نمره مکتسبه ، با ارزش وزنی چهل (40) درصد برای حیطه عمومی و
                      شصت (60) درصد برای حیطه تخصصی و اختصاصی محاسبه گردیدهاست.
                    </p>
                    <p>
                      تذکرخیلی مهم: بر اساس بندهای 2 تا 4 تذکرات مهم دفترچه
                      راهنمای آزمون (صفحه8) ، مسئولیت ناشی از عدم رعایت دقیق ظوابط
                      و شرایط اعلام شده در مفاد آگهی ویا ارائه مدارک به صورت
                      ناقص در زمان بررسی مدارک ، مصاحبه و گزینش برعهده داوطلب
                      خواهد بودو در محرز شود داوطلب به اشتباه یا به عمد اطلاعات
                      خلاف واقع داده و یا فاقد شرایط مندرج در آگهی باشد ، از انجام
                      مراحل بعدی محروم گردیده و در صورت صدور حکم استخدامی، حکم
                      مزبور لغو و بلا اثر می شود<div className=""></div>، هر
                      مرحله از آزمون، مصاحبه و جذب،
                    </p>
                    <p>
                      {" "}
                      داوطلبانی که نسبت به مندرجات کارنامه اعتراض دارند، می
                      تواننداز 2 تا 7 خرداد ماه با مراجعه به پروفابل خود (بخش اعتراضات) نسبت به
                      ثبت اعتراض یا درخواست خوداقدام نمایند.
                    </p>
                  </ul>
             
              </fieldset>
            </Col>
            {/* <Col lg={12}>
              <h6 className="section-title">خلاصه نتایج</h6>
              <Table bordered size="sm">
                <tbody>
                  {varifyData?.overallExamPerformance?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.title}</td>
                      <td>{item.score}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <div className="footer mt-3">
                <p>
                  🔹 توضیحات: این کارنامه صرفاً جهت اطلاع رسانی است و ملاک نهایی
                  پذیرش نمی‌باشد.
                </p>
              </div>
              {/* 👆👆 پایان جایگزین اینجا 
            </Col> */}
          </Row>
        </Container>

        {/* <Container className="mt-2">
            <Row>
              <Col lg={12} md={12}>
                <span className="content-value ">توضیحات :</span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  ‍‍۱ . به دلیل رعایت پروتکل‌های بهداشتی و بر اساس آیین‌نامه
                  وزارت بهداشت، بخش «باجه امانات» حذف گردیده است. بنابراین همراه
                  داشتن هرگونه وسایل شخصی به جز مدارک هویتی و مداد و پاک ‌کن
                  ممنوع است.
                </span>
              </Col>
            </Row>
          </Container> */}
      </div>
      {/* دکمه دانلود PDF */}
      <div className="text-center m-4">
        <button className="printBtn" onClick={handleExportPDF}>
          دریافت PDF
        </button>
      </div>
    </Container>
  );
};

export default Receipt;
