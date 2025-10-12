import React from "react";
import { useStepThreeLogic } from "./useStepThreeLogic";
import { useGeographyData } from "./useGeographyData";
import "./StepThree.scss";

const StepThree = ({ onNext, onPrevious }) => {
  const {
    formData,
    isEditable,
    errors,
    handleChange,
    handleNext,
    handlePrevious,
    toggleEdit,
    loadingApi,
  } = useStepThreeLogic({ onNext, onPrevious });
  const {
    provinces,
    cities,
    allGeographies,
    loading: geoLoading,
    error: geoError,
  } = useGeographyData();

  const handleProvinceChange = (e) => {
    const provinceName = e.target.value;
    console.log("Selected provinceName:", provinceName, "formData:", formData); 
    handleChange({
      target: { name: "province", value: provinceName },
    });
    handleChange({ target: { name: "city", value: "" } });
  };

  const handleCityChange = (e) => {
    const cityName = e.target.value;
    console.log("Selected cityName:", cityName, "formData:", formData); 
    handleChange({
      target: { name: "city", value: cityName },
    });
  };

  return (
    <div className="step3-container">
      {loadingApi || geoLoading ? (
        <div>در حال بارگذاری...</div>
      ) : geoError ? (
        <div className="error">{geoError}</div>
      ) : (
        <form className="formThree" onSubmit={handleNext}>
          <div className="step3-form-group">
            <label>استان:</label>
            {isEditable ? (
              <select
                name="province"
                value={formData.province}
                onChange={handleProvinceChange}
              >
                <option value="">انتخاب کنید</option>
                {provinces.map((province) => (
                  <option
                    key={province.GeographyId}
                    value={province.GeographyName}
                  >
                    {province.GeographyName}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                name="province"
                value={formData.province}
                readOnly
                placeholder="استان خود را وارد کنید"
              />
            )}
            {errors.province && (
              <span className="error">{errors.province}</span>
            )}
          </div>

          <div className="step3-form-group">
            <label>شهر:</label>
            {isEditable ? (
              <select
                name="city"
                value={formData.city}
                onChange={handleCityChange}
                disabled={!formData.province}
              >
                <option value="">انتخاب کنید</option>
                {cities
                  .filter((city) => {
                    const provinceId = provinces.find(
                      (p) => p.GeographyName === formData.province
                    )?.GeographyId;
                    const filteredCities = cities.filter(
                      (c) =>
                        c.GeographyParent === provinceId ||
                        c.GeographyParent === String(provinceId)
                    );
                    console.log(
                      "Filtering cities for provinceId:",
                      provinceId,
                      "formData.province:",
                      formData.province,
                      "Filtered cities:",
                      filteredCities
                    ); 
                    return provinceId
                      ? city.GeographyParent === provinceId ||
                          city.GeographyParent === String(provinceId)
                      : false;
                  })
                  .map((city) => (
                    <option key={city.GeographyId} value={city.GeographyName}>
                      {city.GeographyName}
                    </option>
                  ))}
              </select>
            ) : (
              <input
                type="text"
                name="city"
                value={formData.city}
                readOnly
                placeholder="شهر خود را وارد کنید"
              />
            )}
            {errors.city && <span className="error">{errors.city}</span>}
          </div>

          <div className="step3-form-group">
            <label>آدرس:</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              readOnly={!isEditable}
              placeholder="آدرس خود را وارد کنید"
            />
            {errors.address && <span className="error">{errors.address}</span>}
          </div>

          <div className="step3-form-group">
            <label>کد پستی:</label>
            <input
              type="text"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              readOnly={!isEditable}
              placeholder="کد پستی خود را وارد کنید"
            />
            {errors.postalCode && (
              <span className="error">{errors.postalCode}</span>
            )}
          </div>

          <div className="step3-form-group">
            <label>شماره تماس اضطراری:</label>
            <input
              type="text"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              readOnly={!isEditable}
              placeholder="شماره تماس اضطراری خود را وارد کنید"
            />
            {errors.mobile && <span className="error">{errors.mobile}</span>}
          </div>

          <div className="step3-form-actions">
            <button
              type="button"
              className="step3-prev-button"
              onClick={handlePrevious}
            >
              مرحله قبل
            </button>
            <button type="submit" className="step3-next-button">
              مرحله بعد
            </button>
            <button
              type="button"
              className="step3-edit-button"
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

export default StepThree;
