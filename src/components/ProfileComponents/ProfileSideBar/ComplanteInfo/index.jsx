import React, { useState, useRef, useEffect } from "react";
import "./index.scss";
import { Divider } from "@mui/material";
import {
  Row,
  Col,
  Collapse,
  Form,
  Spinner,
  Card,
  Modal,
  Button,
} from "react-bootstrap";
import { FaChevronDown, FaChevronUp, FaTimes } from "react-icons/fa";
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import Swal from "sweetalert2";
import axios from "axios";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import MUIButton from "@mui/material/Button"; // نام گذاشتم MUIButton تا با Buttonِ react-bootstrap تداخل نکنه

export default function RequestBox() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "" });
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [attachFileId, setAttachFileId] = useState(null);
  const [tickets, setTickets] = useState([]); // لیست تیکت‌ها
  const fileInput = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [varifyData, SetvarifyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [ErrorMessage, setErrorMessage] = useState(
    "داوطلب گرامی قبل از برگزاری آزمون ، باجه  ثبت اعتراض در دسترس نمیباشد."
  );
  const hasTicket = tickets.length > 0;

  const handleShowTicket = (ticket) => {
    setSelectedTicket(ticket);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedTicket(null);
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // گرفتن لیست تیکت‌های کاربر
  const getApplicantTickets = async (applicantId, nationalCode) => {
    try {
      const response = await axios.get(
        "https://cardapi.iranrtc.ir/api/v1/Ticket/get-applicant-tickets",
        {

          params: {
            ApplicantId: applicantId,
            ApplicantNationalCode: nationalCode,
            Type:"1",
          },
          headers: { accept: "*/*", language: 1 },
        }
      );
      setTickets(response.data.result.items || []);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
  };

  useEffect(() => {
    const userdata = localStorage.getItem("user");
    if (userdata) {
      const parsed = JSON.parse(userdata);
      const nationalCode = parsed?.UserInfo?.UserNationalCode;
      const applicantId = parsed?.UserInfo?.UserApplicantRef;
      if (nationalCode && applicantId) {
        getApplicantTickets(applicantId, nationalCode);
      }
    }
  }, []);

  // آپلود فایل و دریافت attachFileId
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      alert("حداکثر سایز مجاز برای تصویر 500 کیلوبایت است!");
      e.target.value = ""; // پاک کردن انتخاب فایل
      return;
    }

    setPreview(URL.createObjectURL(file));

    const formDataAPI = new FormData();

    formDataAPI.append("files", file);

    try {
      setUploading(true);
      const response = await fetch(
        "https://cardapi.iranrtc.ir/api/v1/File/upload-base64-doc",
        {
          method: "POST",
          headers: { language: "1" },
          body: formDataAPI,
        }
      );
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setAttachFileId(data.result.list[0].id || null);
    } catch (error) {
      console.error("Upload error", error);
      alert("خطا در آپلود فایل");
      setAttachFileId(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setAttachFileId(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  // ثبت تیکت جدید
  const handleSubmit = async () => {
    if (!attachFileId) {
      alert("ابتدا فایل را آپلود کنید.");
      return;
    }

    const userdata = localStorage.getItem("user");
    if (!userdata) return;

    const parsed = JSON.parse(userdata);
    const nationalCode = parsed?.UserInfo?.UserNationalCode;
    const applicantId = parsed?.UserInfo?.UserApplicantRef;

    const ticketData = {
      applicantId,
      applicantNationalCode: nationalCode,
      applicantDescription: formData.name,
      attachFileId,
    };

    try {
      const response = await fetch(
        "https://cardapi.iranrtc.ir/api/v1/Ticket/create-ticket",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json-patch+json",
            language: "1",
            accept: "*/*",
          },
          body: JSON.stringify(ticketData),
        }
      );

      if (!response.ok) throw new Error("Ticket creation failed");

      const data = await response.json();
      Swal.fire({
        title: "تیکت شما با موفقیت ارسال شد!",
        icon: "success",
        confirmButtonText: "بستن",
      });

      // ریست فرم
      setFormData({ name: "" });
      setPreview(null);
      setAttachFileId(null);
      if (fileInput.current) fileInput.current.value = "";
      setOpen(false);

      // بروزرسانی لیست تیکت‌ها
      getApplicantTickets(applicantId, nationalCode);
    } catch (error) {
      console.error(error);
      alert("خطا در ایجاد تیکت");
    }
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
      console.error("Error fetching applicant card:", e.response.data.message);
    } finally {
      setLoading(false); // دیتا لود شد
      // setErrorMessage(' در حال حاضر شما در هیچ آزمونی ثبت نام نکرده اید!')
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
        <h4 className="not-found">{ErrorMessage}</h4>
      </div>
    );
  } else
    return (
      <div className="mt-2 p-2 m-2">
        <div className="d-flex justify-content-center">
          <h4 className="heder-title">باجه رفع نقص</h4>
        </div>
        <Divider />

        <Row className="mt-2">
          <Col lg={12}>
            {/* هدر Collapse */}
            <div className="d-flex justify-content-center">
              <div
                className="d-flex justify-content-center align-items-center p-2  rounded ticket-btn "
                style={{ cursor: "pointer" }}
                onClick={() => setOpen(!open)}
                aria-controls="request-collapse"
                aria-expanded={open}
              >
                <span className="fw-bold">
                  ثبت درخواست {open ? <FaChevronUp /> : <FaChevronDown />}
                </span>
              </div>
            </div>

            {/* بدنه Collapse */}
            <Collapse in={open}>
              <div id="request-collapse" className="mt-3 p-3 shadow rounded">
                <Form className="p-2">
                  <Form.Group className="mb-3" controlId="formName">
                    <Form.Label>متن درخواست</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="name"
                      placeholder="متن درخواست را وارد کنید"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <div className="file-upload-section mb-3">
                    {!preview && (
                      <label htmlFor="file" className="upload-icon">
                        <span>تصویر</span>
                        <MdOutlineAddPhotoAlternate size={40} />
                      </label>
                    )}
                    <input
                      type="file"
                      id="file"
                      name="file"
                      accept="image/png, image/jpeg, image/jpg"
                      style={{ display: "none" }}
                      ref={fileInput}
                      onChange={handleFileChange}
                    />
                    {preview && (
                      <div className="image-preview mt-2">
                        <img
                          src={preview}
                          alt="Uploaded"
                          style={{ maxWidth: "100%", maxHeight: "200px" }}
                        />
                        <button
                          type="button"
                          className="remove-btn btn btn-danger btn-sm mt-1"
                          onClick={handleRemoveImage}
                        >
                          <FaTimes />
                        </button>
                      </div>
                    )}
                    {uploading && (
                      <Spinner animation="border" size="sm" className="mt-2" />
                    )}
                  </div>

                  <div className="d-flex justify-content-center mt-3">
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleSubmit}
                      disabled={tickets.length > 0} // ⬅️ فقط اگر تیکتی وجود دارد، غیرفعال شود
                    >
                      ثبت درخواست
                    </button>
                  </div>

                  {tickets.length > 0 && (
                    <p className="text-danger text-center mt-2">
                      شما قبلاً یک درخواست ثبت کرده‌اید و تا زمان بررسی، امکان
                      ثبت تیکت جدید وجود ندارد.
                    </p>
                  )}
                </Form>
              </div>
            </Collapse>

            {/* لیست تیکت‌ها */}
            <div className="mt-4">
              <h5 className="text-center mb-2">درخواست های شما</h5>
              {tickets?.length === 0 && <p>هیچ تیکتی یافت نشد.</p>}
              {[...tickets]?.reverse()?.map((ticket) => (
                <Card key={ticket.id} className="m-2 request-card">
                  <Card.Body>
                    <Row>
                      {/* First column */}

                      {/* Second column */}
                      <Col
                        lg={6}
                        md={6}
                        // xs={{ order: 2 }}
                      >
                        <p>کد پیگیری : {ticket.refCode}</p>{" "}
                      </Col>
                      <Col
                        lg={6}
                        md={6}
                        // xs={{ order: 2 }}
                        className="text-left"
                      >
                        <strong>
                          {" "}
                          {ticket.answerDescription === null ? (
                            <span className="in-prog"> در حال برسی </span>
                          ) : (
                            <span className="answred">پاسخ داده شده</span>
                          )}
                        </strong>{" "}
                      </Col>
                      <Col
                        lg={12}
                        md={12}
                        // xs={{ order: 1 }}
                      >
                        <strong>شرح درخواست: </strong>{" "}
                        <p className="user-requesr">
                          <p className="mt-1 user-requesr-box">
                            {ticket.applicantDescription}
                          </p>{" "}
                        </p>
                      </Col>
                    </Row>

                    <Row>
                      <Col lg={12} className="text-left">
                        <strong
                          className="more-options"
                          style={{ cursor: "pointer", color: "blue" }}
                          onClick={() => handleShowTicket(ticket)}
                        >
                          {" "}
                          مشاهده درخواست
                        </strong>
                      </Col>
                    </Row>
                    {/* <Row>
                    <Col lg={12} className="text-left">
                    <strong> <a href={`https://cardapi.iranrtc.ir/api/v1/File/get-file-as-link?DocumentId=${ticket.attachFileId}`}>دانلود عکس ارسالی</a></strong>
                    </Col>
                  </Row>
                  <p className="operaitor-requesr">
                    <strong>پاسخ درخواست:</strong>
                    <br />{" "}
                  </p>
                  <p className=" operaitor-requesr-answare">
                    {ticket.answerDescription === null
                      ? "درخواست شما در حال برسی میباشد"
                      : ticket.answerDescription}
                  </p> */}
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Col>
          <Dialog
            open={showModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            BackdropProps={{ style: { backgroundColor: "rgba(0,0,0,0.5)" } }} // بک‌دراپ اطمیناناً نیمه‌شفاف مشکی
          >
            <DialogTitle>
              {" "}
              <strong>جزئیات درخواست</strong>
            </DialogTitle>

            <DialogContent dividers>
              {selectedTicket && (
                <>
                  <p>
                    <strong>کد پیگیری:</strong> {selectedTicket.refCode}
                  </p>
                  <strong>شرح درخواست: </strong>{" "}
                  <p className="user-requesr">
                    <p className="mt-1 user-requesr-box">
                      {selectedTicket.applicantDescription}
                    </p>{" "}
                  </p>
                  <p className="operaitor-requesr">
                    <strong>پاسخ درخواست:</strong>
                    <br />{" "}
                  </p>
                  <p className=" operaitor-requesr-answare">
                    {selectedTicket.answerDescription === null
                      ? "درخواست شما در حال برسی میباشد"
                      : selectedTicket.answerDescription}
                  </p>
                  {selectedTicket.attachFileId && (
                    <p>
                      <strong>فایل ضمیمه: </strong>
                      <a
                        href={`https://cardapi.iranrtc.ir/api/v1/File/get-file-as-link?DocumentId=${selectedTicket.attachFileId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        دانلود فایل
                      </a>
                    </p>
                  )}
                </>
              )}
            </DialogContent>

            <DialogActions>
              <MUIButton onClick={handleClose} variant="contained">
                {" "}
                <strong>بستن</strong>
              </MUIButton>
            </DialogActions>
          </Dialog>
        </Row>
      </div>
    );
}
