import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Image, Spinner } from "react-bootstrap";
import "./index.scss";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import html2pdf from "html2pdf.js";

const Receipt = () => {
  const [varifyData, SetvarifyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [personalImage, setPersonalImage] = useState("");
   const [ErrorMessage, setErrorMessage] = useState('  در حال حاضر شما در هیچ آزمونی ثبت نام نکرده اید!');
  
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
      filename: "کارت ورود به جلسه.pdf",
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
    try {
      const response = await axios.get(
        "https://cardapi.iranrtc.ir/api/v1/Report/get-applicant-card-info",
        {
          params: {
            ExamId: 1,
            ApplicantNationalCode: nationalCode,
            ApplicantId: applicantId,
          },
          headers: {
            Accept: "*/*",
            Language: 1,
          },
        }
      );

      console.log(response);

      SetvarifyData(response.data.result.item);
      setLoading(false); // دیتا لود شد
    } catch (e) {
      console.error("Error fetching applicant card:", e);
            setErrorMessage(e.response.data.message)

      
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
  console.log("aaaaaaaaaaa", varifyData.length === 0);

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
          <Container className=" cart-card-body position-relative mt-2 ">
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
                  <Col></Col>
                  <Col>
                    <Row className="d-flex justify-content-center">
                      <div className="personal-img-div text-left position-relative">
                        <Image
                          src={personalImage || "/assets/images/logo3.png"}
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
                  <Col lg={12} className="d-flex justify-content-center mt-1">
                    <strong className="text-center exam-title-caption">
                      کارت شرکت در آزمون استخدامی بانک مرکزی جمهوری اسلامی ایران
                    </strong>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Row className="code-content-container">
              <Col lg={2} md={2} xs={3}>
                <div className="text-center">
                  <h6 className="w-100 cart-number-title ">شماره داوطلب</h6>
                  <strong className="w-100 cart-number-border">
                    {" "}
                    {varifyData?.applicantCode}
                  </strong>
                </div>
              </Col>
              <Col lg={10} md={10} xs={9} className="text-center">
                <p className="text-number-title mt-1">
                  به حروف :{" "}
                  <span className="text-number-value">
                    {varifyData?.applicantCodePersianText}
                  </span>
                </p>
              </Col>
            </Row>

            <Row className="mt-1 personal-content-container">
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  کد ملی :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.nationalCode}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  نوع سهمیه ثبت نامی :{" "}
                  <span className="content-value">{varifyData?.quotaType}</span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  نام و نام خانوادگی :{" "}
                  <span className="content-value">
                    {`${varifyData.firstname} ${varifyData?.lastname}`}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  نام پدر :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.fatherName}{" "}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  وضعیت تاهل :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.marriageState}{" "}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  چپ دست :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.isLeftHand}{" "}
                  </span>
                </p>
              </Col>

              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  وضعیت ایثارگری :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.veteranState}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  جنسیت :{" "}
                  <span className="content-value"> {varifyData?.gender}</span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  مقطع تحصیلی :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.educationLevel}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  تاریخ تولد :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.birthDateShamsi}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  رشته تحصیلی :{" "}
                  <span className="content-value">
                    {varifyData?.educationField}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  شماره شناسنامه :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.shenasnameCode}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  تاریخ فارغ التحصیلی :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.graduationDateShamsi}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  دین :{" "}
                  <span className="content-value"> {varifyData?.religion}</span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  معدل مدرک تحصیلی ثبت نامی :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.graduationAverage}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  معلولیت :{" "}
                  <span className="content-value">
                    {" "}
                    {varifyData?.disability}
                  </span>
                </p>
              </Col>
              <Col lg={6} md={6} xs={6}>
                <p className="content-title ">
                  {" "}
                  نیازمند منشی :{" "}
                  <span className="content-value">
                    {varifyData?.needAssist}
                  </span>
                </p>
              </Col>
              <Col lg={12} md={12}>
                <p className="content-title ">
                  دستگاه اجرایی / شغل مورد تقاضا / محل مورد تقاضا :{" "}
                  <span className="content-value">
                    {varifyData?.organization_Job_Place}
                  </span>
                </p>
              </Col>
              {/* <Col lg={12} md={12}>
                <p className="content-title ">
                  {" "}
                  سهمیه بومی :{" "}
                  <span className="content-value">
                    {varifyData?.nativeDesc}
                  </span>
                </p>
              </Col> */}
            </Row>
            <Row>
              <Col lg={12} md={12} className="mt-1">
                <p className="content-title ">
                  محل برگزاری آزمون :{" "}
                  <span className="content-value">{varifyData?.examPlace}</span>
                </p>
              </Col>
              <Col lg={12} md={12}>
                <p className="content-title ">
                  آدرس :{" "}
                  <span className="content-value"> {varifyData?.address}</span>
                </p>
              </Col>
              <Col lg={12} md={12}>
                <p className="content-title red-type ">
                  تاریخ و زمان شروع فرایند برگزاری آزمون :{" "}
                  <span className=" red-type">
                    {varifyData?.examStartDateTime}
                  </span>
                </p>
              </Col>
              <Col lg={12} md={12}>
                <p className="content-title ">
                  <span className="content-value finger-print">
                    محل امضاء و اثر انگشت
                  </span>
                </p>
              </Col>
            </Row>
            <Row className="mt-2">
              <Col lg={12} md={12}>
                <span className="content-value hint-style">
                  ۱. همراه داشتن هرگونه وسیله الکترونیکی (مانند تلفن همراه٬ساعت
                  هوشمند٬دستبند هوشمند٬انگشتر هوشمند٬پیجر٬ماشین حساب و... ) در
                  جلسه آزمون خلاف ضوابط بوده وبا داوطلب به عنوان متخلف برخورد
                  خواهد شد.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value hint-style">
                  ۲. در زمان حضور در جلسه آزمون همراه داشتن پرینت کارت در
                  آزمون٬اصل کارت ملی و یا شناسنامه عکس دار٬همچنین مداد نرم مشکی
                  و پاکن الزامی است.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value hint-style">
                  ۳. حضور داوطلبان یک ساعت قبل از شروع فرایند برگزاری آزمون در
                  حوزه امتحانی٬ الزامی می باشد.
                </span>
              </Col>
            </Row>
          </Container>
          <div className="cut-border-contianer">
            <span className="cut-border">از اینجا برش دهید</span>
          </div>

          <Container className="mt-2">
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
              <Col lg={12} md={12}>
                <span className="content-value ">
                  ۲ . در صورتی که در اطلاعات مندرج در بندهای کارت ورود به جلسه
                  شما (به غیر از کد ملی) مغایرتی وجود دارد، لازم است از طریق
                  «باجه رفع نقص الکترونیکی» در پروفایل کاربری نسبت به اصلاح آن
                  اقدام و کارت ورود به جلسه جدید دریافت نمایید.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  ۳ . محل برگزاری آزمون به هیچ عنوان قابل تغییر نمی‌باشد.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  ۴ . در روز آزمون همراه داشتن موارد زیر الزامی است:
                </span>
                <span className="content-value ">
                  <br />- پرینت کارت شرکت در آزمون
                </span>
                <span className="content-value ">
                  <br />- اصل کارت ملی یا شناسنامه عکس‌دار
                </span>
                <span className="content-value ">
                  <br /> - مداد مشکی نرم و پاک‌ کن
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  {" "}
                  ۵. امضای داوطلب بر روی کارت شرکت در آزمون باید توسط داوطلب و
                  فقط در جلسه امتحان تکمیل گردد.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  {" "}
                  ۶ .درب حوزه‌های امتحانی رأس ساعت ۸:۳۰ صبح بسته خواهد شد و پس
                  از آن از ورود داوطلبان جلوگیری به عمل می‌آید.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  {" "}
                  ۷ .همراه داشتن هرگونه وسیله الکترونیکی مانند تلفن همراه، ساعت
                  هوشمند، دستبند یا انگشتر هوشمند، پیجر، ماشین‌حساب و … همچنین
                  وسایل اضافی مانند کیف دستی، ساک، کتاب و جزوه در جلسه آزمون
                  ممنوع بوده و تخلف محسوب می‌شود.
                </span>
              </Col>
              <Col lg={12} md={12}>
                <span className="content-value ">
                  {" "}
                  ۸ .در صورتی که مدارک داوطلب با اطلاعات مندرج در فرم ثبت‌نام و
                  مفاد دفترچه آزمون مغایرت داشته باشد، در هر مرحله از آزمون
                  (اعلام نتایج اولیه، مصاحبه، یا حتی پس از پذیرش نهایی) داوطلب
                  حذف خواهد شد و هیچ‌گونه حق اعتراضی وجود نخواهد داشت.
                </span>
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
