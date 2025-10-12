import React, { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import "./ContactForm.scss";
import { api } from "../../../../apiService";
import { useAuth } from "../../../../AuthContext";
import Swal from "sweetalert2";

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
       .min(30, "آدرس باید حداقل 3۰ کاراکتر باشد")
    .required("آدرس را وارد کنید")
    .matches(/^[\u0600-\u06FF\s\d.,-]+$/, "آدرس باید با حروف فارسی، باشد"),
});
const mapSavedDataToDefaults = (data) => {
  return {
    phone: data?.ContactEmergencyCallNumber || "",
    postalCode: data?.ContactPostalCode || "",
    province: data?.ContactResidenceProvinceRef?.GeographyId || "",
    city: data?.ContactResidenceCountyRef?.GeographyId || "",
    address: data?.ContactResidenceAddress || "",
  };
};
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
    defaultValues: mapSavedDataToDefaults(savedData) || {},
  });
  console.log("place location", savedData);
  const { user, logout } = useAuth();
  const [selectedProvince, setSelectedProvince] = useState(0);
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
    // console.log("Sdasdasfhqwjerhwq", allGeographies.filter(
    //     (city) =>
    //       city.GeographyParent !== null &&
    //       city.GeographyParent?.GeographyId === provinceId
    //   ));
    console.log("iwqrhqwrhwqr", provinceId); // Iman
    setSelectedProvince(provinceId);
    // Iman
    setCities(
      allGeographies.filter(
        (city) =>
          city.GeographyParent !== null &&
          city.GeographyParent?.GeographyId === provinceId
      )
    );
  };

  useEffect(() => {
    if (savedData) {
      const defaults = mapSavedDataToDefaults(savedData);
      reset(defaults);

      // set selected province so cities can be filtered
      setSelectedProvince(defaults.province); // Iman

      // Don't reset city here — wait for cities to load
    }
  }, [savedData, reset]);

  // 2. وقتی cities تغییر کرد و savedData هست، مقدار city رو ست کن

  //Iman
  // useEffect(() => {
  //   if (savedData && cities.length > 0) {
  //     const cityId = savedData.ContactResidenceCountyRef?.GeographyId;
  //     if (cityId) {
  //       reset((formValues) => ({
  //         ...formValues,
  //         city: cityId,
  //       }));
  //     }
  //   }
  // }, [cities, savedData, reset]);
  useEffect(() => {
    if (selectedProvince && savedData?.ContactResidenceCountyRef?.GeographyId && cities.length > 0) {
      const cityId = savedData.ContactResidenceCountyRef.GeographyId;
      const cityExists = cities.some((city) => String(city.GeographyId) === String(cityId));

      if (cityExists) {
        reset((formValues) => ({
          ...formValues,
          city: cityId,
        }));
      }
    }
  }, [selectedProvince, cities, savedData, reset]);
  useEffect(() => {
    if (selectedProvince) {
      setCities(
        allGeographies.filter(
          (city) =>
            city.GeographyParent !== null &&
            city.GeographyParent?.GeographyId === selectedProvince
        )
      );
    } else {
      setCities([]);
    }
  }, [selectedProvince, allGeographies]);

  const onSubmit = (data) => {
    console.log("ContactForm data:", data); // برای دیباگ
    updateFormData(data, "step3"); // ذخیره داده‌های فرم
    PostData(data);
  };

  const PostData = async (data) => {
    try {
      const params = {
        ContactId: savedData.ContactId,
        ContactEmergencyCallNumber: data.phone,
        ContactPostalCode: data.postalCode,
        ContactResidenceProvinceRef: data.province,
        ContactResidenceCountyRef: data.city,
        ContactResidenceAddress: data.address,
      };
      console.log("ContactForm params:", params);
      const response = await api.put(
        `/contact/${savedData.ContactId}`,
        [params],
        {
          headers: {
            DEBUG: true,
            UI: true,
            "Content-Type": "application/json",
            Authorization: localStorage.getItem("RayanToken"),
          },
        }
      );

      console.log("ContactForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantContactRef: response.data.Inserted_Id },
          "step3"
        );
        onNext();
      } else if (response?.status === 403) {
        const payment = await api.post("auth/logout", {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
          },
        });
        if (payment.status === 200) {
          logout();
          window.location.reload();
        }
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
          <label>شماره تماس اضطراری:</label>
          <input type="text" {...register("phone")} />
          {errors.phone && <span>{errors.phone.message}</span>}
        </div>
        <div className="form-group">
          <label>کد پستی:</label>
          <input type="text" {...register("postalCode")} />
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
            {console.log("kashfjwertjkwee", cities)}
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
