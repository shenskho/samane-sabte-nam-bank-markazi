import React, { useEffect, useState } from "react";
import "./StepOne.scss";
import { useFormLogic } from "./useFormLogic";
import { useGeography } from "./useGeography";
import TextInput from "./TextInput";
import GenderRadio from "./GenderRadio";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { api } from "../../../apiService";

const StepOne = ({ onNext, onGenderChange }) => {
  const {
    formData,
    setFormData,
    isEditable,
    errors,
    handleChange,
    toggleEdit,
    handleSubmit,
    religions,
    genders,
    maritalStatuses,
    apiError,
    loadingApi,
  } = useFormLogic({ onNext });

  const { provinces, cities, loading, error, updateCities, allGeographies } =
    useGeography();
  const [loadingApplicant, setLoadingApplicant] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingApplicant(true);
      try {
        const applicantId = localStorage.getItem("Apllicant");
        if (!applicantId) {
          console.warn("شناسه داوطلب یافت نشد");
          return;
        }
        const response = await api.get(`applicant/${applicantId}`, {
          headers: { DEBUG: true, UI: true },
        });
        if (response.data?.Status === 200) {
          console.log(response.data.Result);
          const applicantData = response.data.Result;
          setFormData({
            nationalCode:
              applicantData.ApplicantProfileRef?.ProfileNationalCode || "",
            firstName:
              applicantData.ApplicantProfileRef?.ProfileFirstName || "",
            lastName: applicantData.ApplicantProfileRef?.ProfileLastName || "",
            fatherName:
              applicantData.ApplicantProfileRef?.ProfileFatherName || "",
            phoneNumber:
              applicantData.ApplicantProfileRef?.ProfileIdNumber || "",
            mobile:
              applicantData.ApplicantProfileRef?.ProfileMobileNumber || "",
            birtDate: applicantData.ApplicantProfileRef?.ProfileBirthDate || "",
            provice:
              applicantData.ApplicantContactRef?.ContactResidenceProvinceRef,
            city: applicantData.ApplicantContactRef?.ContactResidenceCountyRef,
            religion:
              applicantData.ApplicantProfileRef?.ProfileReligionRef
                ?.ReligionName || "",
            mariage:
              applicantData.ApplicantProfileRef?.ProfileMarriageRef
                ?.MarriageName || "",
            children:
              applicantData.ApplicantProfileRef?.ProfileChildrenCount || "",
            gender:
              applicantData.ApplicantProfileRef?.ProfileGenderRef?.GenderId ||
              "",
          });
        }
      } catch (err) {
        console.error("Error fetching applicant data in StepOne:", err);
      } finally {
        setLoadingApplicant(false);
      }
    };
    fetchData();
  }, [setFormData]);
  useEffect(() => {
    if (formData.provice && !loading && allGeographies.length > 0) {
      updateCities(formData.provice);
    }
  }, [formData.provice, loading, allGeographies, updateCities]);

  const handleProvinceChange = (e) => {
    const provinceId = e.target.value;
    handleChange({ target: { name: "city", value: "" } });
    handleChange(e);
    updateCities(provinceId);
  };

  const handleDateChange = (date) => {
    const formattedDate = date ? date.format("YYYY/MM/DD") : "";
    handleChange({ target: { name: "birtDate", value: formattedDate } });
  };

  const getDisplayValue = (key, type) => {
    const value = formData[key];
    if (!value) return "";
    if (type === "province" || type === "city") {
      const item =
        type === "province"
          ? provinces.find((p) => p.GeographyId === Number(value))
          : cities.find((c) => c.GeographyId === Number(value));
      return item ? item.GeographyName : "";
    }
    return value;
  };

  const handleGenderChange = (e) => {
    console.log("جنسیت انتخاب‌شده توی StepOne:", e.target.value);
    handleChange(e);
    onGenderChange(e.target.value);
  };

  useEffect(() => {
    if (formData.gender) {
      console.log("جنسیت اولیه فرستاده‌شده به والد:", formData.gender);
      onGenderChange(formData.gender);
    }
  }, [formData.gender, onGenderChange]);

  return (
    <div className="step1-container">
      {(loading || loadingApplicant || loadingApi || apiError || error) && (
        <p>{apiError || error || "در حال بارگذاری..."}</p>
      )}
      {!loading && !loadingApplicant && !loadingApi && !apiError && !error && (
        <form className="formOne" onSubmit={handleSubmit}>
          <TextInput
            label="کد ملی"
            name="nationalCode"
            value={formData.nationalCode}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="کد ملی خود را وارد کنید"
            error={errors.nationalCode}
          />
          <TextInput
            label="نام"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="نام خود را وارد کنید"
            error={errors.firstName}
          />
          <TextInput
            label="نام خانوادگی"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="نام خانوادگی خود را وارد کنید"
            error={errors.lastName}
          />
          <TextInput
            label="نام پدر"
            name="fatherName"
            value={formData.fatherName}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="نام پدر خود را وارد کنید"
            error={errors.fatherName}
          />
          <TextInput
            label="شماره شناسنامه"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="شماره شناسنامه خود را وارد کنید"
            error={errors.phoneNumber}
          />
          <TextInput
            label="تلفن همراه"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="تلفن همراه خود را وارد کنید"
            error={errors.mobile}
          />
          {isEditable ? (
            <div className="step1-form-group">
              <label>تاریخ تولد:</label>
              <DatePicker
                style={{ width: "100%" }}
                id="birtDate"
                name="birtDate"
                calendar={persian}
                locale={persian_fa}
                value={formData.birtDate}
                onChange={handleDateChange}
                placeholder="تاریخ تولد را انتخاب کنید"
                format="YYYY/MM/DD"
              />
              {errors.birtDate && (
                <small className="error">{errors.birtDate}</small>
              )}
            </div>
          ) : (
            <TextInput
              label="تاریخ تولد"
              name="birtDate"
              value={formData.birtDate}
              onChange={handleChange}
              isEditable={false}
              placeholder="تاریخ تولد خود را وارد کنید"
              error={errors.birtDate}
            />
          )}
          {isEditable ? (
            <>
              <div className="step1-form-group">
                <label>استان محل تولد:</label>
                <select
                  name="provice"
                  value={formData.provice}
                  onChange={handleProvinceChange}
                >
                  <option value="">انتخاب کنید</option>
                  {provinces.map((province) => (
                    <option
                      key={province.GeographyId}
                      value={province.GeographyId}
                    >
                      {province.GeographyName}
                    </option>
                  ))}
                </select>
                {errors.provice && (
                  <small className="error">{errors.provice}</small>
                )}
              </div>
              <div className="step1-form-group">
                <label>شهر محل تولد:</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={!formData.provice}
                >
                  <option value="">انتخاب کنید</option>
                  {cities.map((city) => (
                    <option key={city.GeographyId} value={city.GeographyId}>
                      {city.GeographyName}
                    </option>
                  ))}
                </select>
                {(errors.city ||
                  (!formData.city && formData.provice && isEditable)) && (
                  <small className="error">
                    {errors.city || "لطفاً شهر را انتخاب کنید"}
                  </small>
                )}
              </div>
              <div className="step1-form-group">
                <label>دین:</label>
                <select
                  name="religion"
                  value={formData.religion}
                  onChange={handleChange}
                >
                  <option value="">انتخاب کنید</option>
                  {religions.map((religion) => (
                    <option
                      key={religion.ReligionId}
                      value={religion.ReligionId}
                    >
                      {religion.ReligionName}
                    </option>
                  ))}
                </select>
                {errors.religion && (
                  <small className="error">{errors.religion}</small>
                )}
              </div>
              <div className="step1-form-group">
                <label>وضعیت تاهل:</label>
                <select
                  name="mariage"
                  value={formData.mariage}
                  onChange={handleChange}
                >
                  <option value="">انتخاب کنید</option>
                  {maritalStatuses.map((status) => (
                    <option key={status.MarriageId} value={status.MarriageId}>
                      {status.MarriageName}
                    </option>
                  ))}
                </select>
                {errors.mariage && (
                  <small className="error">{errors.mariage}</small>
                )}
              </div>
            </>
          ) : (
            <>
              <TextInput
                label="استان"
                name="provice"
                value={getDisplayValue("provice", "province")}
                onChange={handleChange}
                isEditable={false}
                placeholder="استان خود را وارد کنید"
                error={errors.provice}
              />
              <TextInput
                label="شهر"
                name="city"
                value={getDisplayValue("city", "city")}
                onChange={handleChange}
                isEditable={false}
                placeholder="شهر خود را وارد کنید"
                error={errors.city}
              />
              <TextInput
                label="دین"
                name="religion"
                value={formData.religion}
                onChange={handleChange}
                isEditable={false}
                placeholder="دین خود را وارد کنید"
                error={errors.religion}
              />
              <TextInput
                label="وضعیت تاهل"
                name="mariage"
                value={formData.mariage}
                onChange={handleChange}
                isEditable={false}
                placeholder="وضعیت تاهل خود را وارد کنید"
                error={errors.mariage}
              />
            </>
          )}
          <GenderRadio
            value={formData.gender}
            onChange={handleGenderChange}
            isEditable={isEditable}
          />
          <TextInput
            label="تعداد فرزند"
            name="children"
            value={formData.children}
            onChange={handleChange}
            isEditable={isEditable}
            placeholder="تعداد فرزندان خود را وارد کنید"
            error={errors.children}
          />
          <div className="step1-form-actions">
            <button
              type="submit"
              className="step1-next-button"
              disabled={
                Object.keys(errors).length > 0 ||
                (isEditable && formData.provice && !formData.city)
              }
            >
              مرحله بعد
            </button>
            <button
              type="button"
              className="step1-edit-button"
              onClick={toggleEdit}
            >
              {isEditable ? "ذخیره" : "ویرایش"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default StepOne;
