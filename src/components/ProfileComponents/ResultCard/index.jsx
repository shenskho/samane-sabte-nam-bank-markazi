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
  const [varifyData, setVarifyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [personalImage, setPersonalImage] = useState("");
  const [errorMessage, setErrorMessage] = useState(
    "در حال حاضر شما در هیچ آزمونی ثبت‌نام نکرده‌اید!"
  );

  const handleExportPDF = () => {
    const element = document.getElementById("receipt-content");

    element.style.width = "210mm";
    element.style.minHeight = "297mm";
    element.style.margin = "0 auto";
    element.style.background = "white";
    element.style.padding = "2mm";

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
        element.style = "";
      });
  };
  /////////////////////////////////reeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeereeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee///////////////

  const getApplicantCard = async (nationalCode, applicantId) => {
    setLoading(true);
    try {
      //کله ماهی
      //  `https://cardapi.iranrtc.ir/api/v1/Report/get-report-card-html-data?applicantId=${5264}&nationalCode=${0315881889}`,  نمونه
      const response = await axios.get(
        `https://cardapi.iranrtc.ir/api/v1/Report/get-report-card-html-data?applicantId=${applicantId}&nationalCode=${nationalCode}`,
        { headers: { Accept: "*/*", Language: 1 } }
      );

      const result = response?.data?.result;
      const avrage =
        result.generalCourses.reduce(
          (sum, c) => sum + (parseFloat(c.courseScoreFrom100) || 0),
          0
        ) / result.generalCourses.length;
      console.log(avrage);
      console.log(result);
      if (avrage !== 0) {
        setVarifyData(result);
      } else {
        setLoading(false);
        setErrorMessage(" شما در آزمون شرکت نکرده اید.  ");
      }
    } catch (e) {
      console.error("Error fetching applicant card:", e);
      setErrorMessage(e?.response?.data?.message || "خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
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
    if (varifyData?.applicantInfo?.personalImage) {
      fetch(
        `https://cardapi.iranrtc.ir/api/v1/File/get-file-as-link?DocumentId=${varifyData.applicantInfo.personalImage}`
      )
        .then((res) => res.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.onloadend = () => setPersonalImage(reader.result);
          reader.readAsDataURL(blob);
        });
    }
  }, [varifyData]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">در حال بارگذاری...</span>
        </Spinner>
      </div>
    );
  }

  if (!varifyData) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <h4 className="not-found">{errorMessage}</h4>
      </div>
    );
  }
  const toPersianDigits = (num) => {
    return num?.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  };
  const info = varifyData.applicantInfo || {};
  const generalCourses = varifyData.generalCourses || [];
  const specializedCourses = varifyData.specializedCourses || [];
  const overalPerformance = varifyData.overalPerformance || [];
  const final = varifyData.finalSumData || {};

  return (
    <Container fluid className="receipt-modal mt-2">
      <div id="receipt-content">
        <Container className="cart-card-body position-relative ">
          {/* Header */}
          <Card className="header-card">
            <Card.Body className="p-0">
              <Row className="headerRow">
                <Col>
                  <Row className="d-flex justify-content-center">
                    <div className="applicant-code">
                      <img src="/assets/images/logo3.png" width="145" />
                    </div>
                  </Row>
                </Col>

                <Col className="d-flex justify-content-center align-items-center">
                  <strong className="text-center exam-title-caption">
                 کارنامه اعلام نتایج آزمون استخدامی بانک مرکزی جمهوری اسلامی ایران سال 1404
                  </strong>
                </Col>

                <Col>
                  <Row className="d-flex justify-content-center">
                    <div className="personal-img-div text-left position-relative">
                      <Image
                        src={
                          personalImage && personalImage.trim() !== ""
                            ? personalImage
                            : "/assets/images/no-image.png"
                        }
                        alt="عکس داوطلب"
                        fluid
                        style={{ width: "80px", objectFit: "cover" }}
                      />

                      <img
                        src="/assets/images/single-logo.png"
                        width="45"
                        alt="لوگو"
                        style={{
                          position: "absolute",
                          bottom: "-12px",
                          left: "70px",
                        }}
                      />
                    </div>
                  </Row>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* اطلاعات داوطلب */}
          <Row className="border-bottom mb-05 ">
            <Col lg={12} className="border-bottom  fw-bold">
              اطلاعات داوطلب
            </Col>

            <Col lg={6} >
              شماره داوطلبی: <span>{info.candidateId ?? "-"}</span>
            </Col>
            <Col lg={6} >
              نام و نام خانوادگی:{" "}
              <span>
                {info.firstName && info.lastName
                  ? `${info.firstName} ${info.lastName}`
                  : "-"}
              </span>
            </Col>
            <Col lg={6} className="mt-05">
              نام پدر: <span>{info.fatherName ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              کد ملی: <span>{info.nationalCode ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              جنسیت: <span>{info.gender === 1 ? "مرد" : "زن"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              مقطع تحصیلی: <span>{info.educationLevel ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              رشته تحصیلی: <span>{info.educationField ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              سهمیه داوطلب: <span>{info.licenseQuotaCondition ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              محل درخواست: <span>{info.selectedProvinceTitle ?? "-"}</span>
            </Col>
            <Col lg={6} className="mt-05">
              شغل رشته: <span>{info.selectedJobTitle ?? "-"}</span>
            </Col>
          </Row>

          {/* دروس عمومی */}
          <Row>
            <Col lg={6}>
              <h6 className="section-title">عملکرد - دروس عمومی</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>نام درس</th>
                    <th>صحیح</th>
                    <th>غلط</th>
                    <th>نزده</th>
                    <th>عملکرد</th>
                    <th>وزن</th>
                  </tr>
                </thead>
                <tbody>
                  {generalCourses.map((c, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{c.courseName}</td>
                      <td>{c.correctAnswers}</td>
                      <td>{c.incorrectAnswers}</td>
                      <td>{c.emptyAnswers}</td>
                      <td className="td-custom">{c.courseScoreFrom100}</td>
                      <td >{c.sectionWeight}</td>
                    </tr>
                  ))}

                  {/* ردیف میانگین عملکرد کلی */}
                  <tr className="table-secondary fw-bold">
                    <td colSpan="5" className="text-center">
                      میانگین
                    </td>
                    <td colSpan="2" className="text-center">
                      {generalCourses.length > 0
                        ? toPersianDigits(
                            "٪" +
                              (
                                generalCourses.reduce(
                                  (sum, c) =>
                                    sum +
                                    (parseFloat(c.courseScoreFrom100) || 0),
                                  0
                                ) / generalCourses.length
                              ).toFixed(2)
                          )
                        : "-"}
                    </td>
                  </tr>
                </tbody>
              </Table>
            </Col>

            {/* دروس تخصصی */}
            <Col lg={6}>
              <h6 className="section-title">عملکرد - دروس تخصصی</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>نام درس</th>
                    <th>صحیح</th>
                    <th>غلط</th>
                    <th>نزده</th>
                    <th>عملکرد</th>
                    <th>وزن</th>
                  </tr>
                </thead>
                <tbody>
                  {specializedCourses.map((c, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{c.courseName}</td>
                      <td>{c.correctAnswers}</td>
                      <td>{c.incorrectAnswers}</td>
                      <td>{c.emptyAnswers}</td>
                      <td className="td-custom">{c.courseScoreFrom100}</td>
                      <td >{c.sectionWeight}</td>
                    </tr>
                  ))}

                  {/* ردیف میانگین عملکرد */}
                  <tr className="table-secondary fw-bold">
                    <td colSpan="5" className="text-center">
                      میانگین
                    </td>
                    <td colSpan="2" className="text-center">
                      {specializedCourses.length > 0
                        ? toPersianDigits(
                            "٪" +
                              (
                                specializedCourses.reduce(
                                  (sum, c) =>
                                    sum +
                                    (parseFloat(c.courseScoreFrom100) || 0),
                                  0
                                ) / specializedCourses.length
                              ).toFixed(2)
                          )
                        : "-"}
                    </td>
                  </tr>
                </tbody>
              </Table>
            </Col>

            <Col lg={12}>
              <h6 className="section-title">عملکرد کلی</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>شرح</th>
                    <th>نمره</th>
                  </tr>
                </thead>
                <tbody>
                  {overalPerformance.map((item, idx) => (
                    <tr
                      key={idx}
                      className={
                        idx === overalPerformance.length - 1
                          ? "table-secondary fw-bold"
                          : ""
                      }
                    >
                      <td>{toPersianDigits(idx + 1)}</td>
                      <td>{item.item1}</td>
                      <td>{toPersianDigits(item.item2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <Table bordered size="sm" className="">
                <thead className="table-light">
                  <tr className="table-secondary text-center fw-bold">
                    <th>#</th>
                    <td>نتیجه نهایی</td>
                    <th>نمره</th>
                  </tr>

                  {/* اطلاعات نهایی */}
                  <tr>
                    <td>1</td>
                    <td>امتیاز آزمون </td>
                    <td>{final.acquiredScore ?? "-"}</td>
                  </tr>
                  <tr>
                    <td>2</td>
                    <td>نمره با اعمال ضرایب</td>
                    <td>{final.scoreWithQuota ?? "-"}</td>
                  </tr>
                  <tr>
                    <td>3</td>
                    <td>رتبه در سهمیه آزاد</td>
                    <td>{final.freeRank ?? "-"}</td>
                  </tr>
                  <tr>
                    <td>4</td>
                    <td>نتیجه نهایی</td>
                    <td>{final.finalDecision ?? "-"}</td>
                  </tr>
                  {/* <tr>
        <td>5</td>
        <td>وضعیت</td>
        <td>{final.freeStatus ?? "-"}</td>
      </tr> */}
                </thead>
              </Table>
            </Col>
            <Col lg={12} md={12} xs={12} className="mt-1">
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
                  {final?.freeStatus === "مردود" ? (
                    <p>
                      {" "}
                      با توجه به نمره مکتسبه وضعیت شما در این آزمون مردود می
                      باشد.
                    </p>
                  ) : (
                    <>
                      <p>
                        با توجه به نمره مکتسبه برای طی مرحله بررسی مدارک معرفی
                        می شوید.
                      </p>
                      <p>
                        داوطلب گرامی شما در عداد دو برابر ظرفیت قرار گرفته اید
                      </p>
                      <p>
                        به منظور ارائه مدارک و مستندات وتطبیق آنبا اظهارات مندرج
                        در فرم ثبت نامی،از شما دعوت به عمل خواهد آمد .در صورت
                        تطبیق و صحت مدارک ،به مرحله بعد راه یافته و در غیر این
                        صورت یا عدم مراجعه،مردود تلقی می گردید . بدیهی است اطلاع
                        رسانی زمان و مکان ارائه مدارک ازسوی بانک مرکزی جمهوری
                        اسلامی ایران انجام خواهد شد. همچنین مدارک وفرم های مورد
                        نیاز جهت برسی مدارک،در اطلاعیه اعلام نتایج آزمون کتبی
                        آمده است.
                      </p>{" "}
                    </>
                  )}
                </div>
              </fieldset>
            </Col>

            {/* نتیجه نهایی */}
            {/* <Col lg={12} className="mt-1">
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
                    top: "-0.7em",

                    right: "1rem",
                    background: "#fff",
                  }}
                >
                  نتیجه نهایی آزمون کتبی
                </legend>
                <Row className="text-right">
                  <Col lg={6} md={6} xs={6}>
                    <p>
                      نمره مکتسبه: <strong>{final.acquiredScore ?? "-"}</strong>
                    </p>
                  </Col>
                  <Col lg={6} md={6} xs={6}>
                    <p>
                      نمره با اعمال ضرایب:{" "}
                      <strong>{final.scoreWithQuota ?? "-"}</strong>
                    </p>
                  </Col>
                  <Col lg={6} md={6} xs={6}>
                    <p>
                      رتبه در سهمیه آزاد:{" "}
                      <strong>{final.freeRank ?? "-"}</strong>
                    </p>
                  </Col>
                  <Col lg={6} md={6} xs={6}>
                    <p>
                      نتیجه نهایی: <strong>{final.finalDecision ?? "-"}</strong>
                    </p>
                  </Col>
                  <Col lg={6} md={6} xs={6}>
                    <p>
                      وضعیت: <strong>{final.freeStatus ?? "-"}</strong>
                    </p>
                  </Col>
                </Row>
              </fieldset>
            </Col> */}

            {/* توضیحات */}
            <Col lg={12}>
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
                    top: "-0.7em",

                    right: "1rem",
                    background: "#fff",
                  }}
                >
                  توضیحات
                </legend>
                <ul className="ul-rtl-left-bullets">
                  <p>
                    این کارنامه صرفا جهت اطلاع داوطلب صادر گردیده و هیچگونه حقی
                    برای استخدام فرد ایجاد نمی کند.
                  </p>
                  <p>
                    نمره مکتسبه ، با ارزش وزنی سی (۳۰) درصد برای حیطه عمومی و
                    هفتاد (۷۰) درصد برای حیطه تخصصی محاسبه گردیده است.
                  </p>
                  <p>
                    تذکرخیلی مهم: بر اساس دفترچه آزمون ، مسئولیت ناشی از عدم
                    رعایت دقیق ضوابط و شرایط اعلام شده در مفاد آگهی و یا ارائه
                    مدارک به صورت ناقص در زمان بررسی مدارک ، مصاحبه و گزینش
                    برعهده داوطلب خواهد بود و چنانچه محرز گردد داوطلب به اشتباه
                    یا به عمد اطلاعات خلاف واقع داده و یا فاقد شرایط مندرج در
                    آگهی باشد ، از انجام مراحل بعدی محروم گردیده و در صورت صدور
                    حکم استخدامی، حکم مزبور لغو و بلا اثر می شود.
                  </p>
                  <p>
                    {" "}
                    داوطلبانی که نسبت به مندرجات کارنامه اعتراض دارند، می توانند
                    با مراجعه به پروفایل خود (بخش درخواست) نسبت به ثبت اعتراض یا
                    درخواست خوداقدام نمایند.
                  </p>
                </ul>
              </fieldset>
            </Col>
          </Row>
        </Container>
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
