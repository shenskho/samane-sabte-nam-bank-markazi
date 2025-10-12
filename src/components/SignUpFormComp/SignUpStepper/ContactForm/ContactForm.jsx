import React, { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import "./ContactForm.scss";
import { api } from "../../../../apiService";

const schema = yup.object().shape({
  phone: yup
    .string()
    .matches(/^09[0-9]{9}$/, "شماره تلفن نامعتبر است")
    .required("شماره تلفن را وارد کنید"),
postalCode: yup
  .string()
  .required("کد پستی را وارد کنید")
  .test("is-valid-postalcode", "کد پستی باید ۱۰ رقم باشد", (value) => {
    if (!value) return false;
    // Convert Persian & Arabic-Indic digits to English
    const normalized = value
      .replace(/[\u06F0-\u06F9]/g, d => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[\u0660-\u0669]/g, d => String.fromCharCode(d.charCodeAt(0) - 1584));
    return /^\d{10}$/.test(normalized);
  }),
  province: yup.string().required("استان را انتخاب کنید"),
  city: yup.string().required("شهر را انتخاب کنید"),
  address: yup
    .string()
    .required("آدرس را وارد کنید")
     .min(30, "آدرس باید حداقل 3۰ کاراکتر باشد")
    .matches(/^[\u0600-\u06FF\s\d.,-]+$/, "آدرس باید با حروف فارسی، باشد"),
});

const ContactForm = ({
  onNext,
  handlePreviousStep,
  updateFormData,
  savedData,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: savedData || {},
  });

  const [selectedProvince, setSelectedProvince] = useState("");
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGeographies = async () => {
      setLoading(true);
      try {
        const response = await api.get("/geography/geographies", {
          headers: { DEBUG: true },
        });
        const geoData = response.data?.Result || [];
        setProvinces(geoData.filter((item) => item.GeographyParent === null));
        setAllGeographies(geoData);
      } catch (err) {
        setProvinces([]);
        setAllGeographies([]);
        console.error("Error fetching geographies:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGeographies();
  }, []);

  const handleProvinceChange = (e) => {
    const provinceId = e.target.value;
    setSelectedProvince(provinceId);
    setCities(
      allGeographies.filter(
        (city) =>
          city.GeographyParent !== null &&
          String(city.GeographyParent?.GeographyId) === String(provinceId)
      )
    );
  };

  useEffect(() => {
    if (selectedProvince) {
      setCities(
        allGeographies.filter(
          (city) =>
            city.GeographyParent !== null &&
            String(city.GeographyParent?.GeographyId) ===
              String(selectedProvince)
        )
      );
    } else {
      setCities([]);
    }
  }, [selectedProvince, allGeographies]);

  useEffect(() => {
    if (savedData) {
      reset(savedData);
      if (savedData.province) {
        setSelectedProvince(savedData.province);
      }
    }
  }, [savedData, reset]);

  const onSubmit = (data) => {
    console.log("ContactForm data:", data);
    updateFormData(data, "step3");
    PostData(data);
  };

  const PostData = async (data) => {
    try {
      const params = {
        ContactId: 0,
        ContactEmergencyCallNumber: data.phone,
        ContactPostalCode: data.postalCode,
        ContactResidenceProvinceRef: data.province,
        ContactResidenceCountyRef: data.city,
        ContactResidenceAddress: data.address,
      };
      console.log("ContactForm params:", params);
      const response = await api.post("/contact", params, {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
        },
      });

      console.log("ContactForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantContactRef: response.data.Inserted_ID },
          "step3"
        );
        onNext();
      }
    } catch (err) {
      console.error("Error posting contact data:", err);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="contact-form-sj">
      <div className="contact-formWrapper">
        <div className="form-group">
          <label>شماره همراه اضطراری:</label>
          <input type="text" {...register("phone")} />
          {errors.phone && <span>{errors.phone.message}</span>}
        </div>
        <div className="form-group">
          <label>کد پستی:</label>
          <input type="text" {...register("postalCode")} />
          <span
            style={{
              fontSize: "12px",
              color: "#666",
              display: "block",
              marginTop: "5px",
            }}
          >
            در وارد کردن کدپستی دقت لازم را به عمل آوردید.
          </span>
          {errors.postalCode && <span>{errors.postalCode.message}</span>}
        </div>
        <div className="form-group">
          <label>استان محل سکونت:</label>
          <select {...register("province")} onChange={handleProvinceChange}>
            <option value="">انتخاب کنید</option>
            {provinces.map((province) => (
              <option key={province.GeographyId} value={province.GeographyId}>
                {province.GeographyName}
              </option>
            ))}
          </select>
          {errors.province && <span>{errors.province.message}</span>}
        </div>
        <div className="form-group">
          <label>شهر محل سکونت:</label>
          <select {...register("city")} disabled={!selectedProvince}>
            <option value="">انتخاب کنید</option>
            {cities.map((city) => (
              <option key={city.GeographyId} value={city.GeographyId}>
                {city.GeographyName}
              </option>
            ))}
          </select>
          {errors.city && <span>{errors.city.message}</span>}
        </div>
        <div className="form-group">
          <label>آدرس:</label>
          <textarea {...register("address")} rows="3" placeholder="نمونه قابل قبول: خیابان - کوچه - پلاک - واحد"></textarea>
          {errors.address && <span>{errors.address.message}</span>}
        </div>
      </div>
      <div className="contactSubmitBtns">
        <button
          onClick={handlePreviousStep}
          className="submit-btn contactSubmit-btn"
        >
          مرحله قبل
        </button>
        <button type="submit" className="contactSubmit-btn">
          مرحله بعد
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
