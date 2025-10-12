import React, { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

const SelectInput = ({ formData, handleChange, errors,disabled,isEdit }) => {
  const [selectedProvince, setSelectedProvince] = useState("");
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);
  const [religions, setReligions] = useState([]);
  const [genderData, setGenderData] = useState([]);
  const [marriageData, setMarriageData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // تابع دریافت داده‌ها دقیقاً مانند ExamForm.jsx
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [geoResponse, religionResponse, genderResponse, marriageResponse] =
        await Promise.all([
          api.get("/geography/geographies", { headers: { DEBUG: true } }),
          api.get("/religion/religions", { headers: { DEBUG: true } }),
          api.get("/gender/genders", { headers: { DEBUG: true } }),
          api.get("/marriage/marriages", { headers: { DEBUG: true } }),
        ]);
      const geoData = geoResponse.data?.Result || [];
      if (Array.isArray(geoData) && geoData.length > 0) {
        setProvinces(geoData.filter((item) => item.GeographyParent === null));
      } else {
        setProvinces([]);
      }
      const religionData = religionResponse.data?.Result || [];
      setGenderData(
        genderResponse.data?.Result.filter((item) => item.GenderId !== "3")
      );
      setMarriageData(marriageResponse.data?.Result || []);
      setAllGeographies(geoData);
      setReligions(religionData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("خطا در دریافت داده‌ها!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
useEffect(() => {
  if (allGeographies.length > 0 && formData.province) {
    const filteredCities = allGeographies.filter(
      (city) => city.GeographyParent?.GeographyId === formData.province.toString()
    );
    setCities(filteredCities);
  } else {
    setCities([]);
  }
}, [allGeographies, formData.province]);
  return (
    <>
      {error && <div className="error">{error}</div>}
      {/* {loading && <p>در حال بارگذاری...</p>} */}

      {!loading && !error && (
        <>
          <div className="form-group">
            <label htmlFor="province">استان محل تولد :</label>
            <select
              id="province"
              disabled={disabled}
              name="province"
              value={formData.province}
              onChange={(e) => {
                setSelectedProvince(e.target.value);
                handleChange(e);
                // فیلتر کردن شهرهای مرتبط با استان انتخابی
                console.log( "akljsdhkjahskjd", allGeographies)
   
                const filteredCities = allGeographies.filter(
                  (city) =>
                   city.GeographyParent?.GeographyId === e.target.value+""
                );
                setCities(filteredCities);
              }}
            >
              <option value="">انتخاب کنید</option>
              {provinces.map((province) => (
                <option key={province.GeographyId} value={province.GeographyId}>
                  {province.GeographyName}
                </option>
              ))}
            </select>
            {errors.province && (
              <small className="error">{errors.province}</small>
            )}
          </div>

          <div className="form-group">

            {console.log("wwwwww",formData)}
            <label htmlFor="city">شهر محل تولد :</label>
            <select
              id="city"
              name="city"
              value={formData.city}
                  disabled={disabled}
              onChange={handleChange}
            >
              <option value="">انتخاب کنید</option>
              {cities.map((city) => (
                <option key={city.GeographyId} value={city.GeographyId}>
                  {city.GeographyName}
                </option>
              ))}
            </select>
            {errors.city && <small className="error">{errors.city}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="religion">دین :</label>
            <select
              id="religion"
              name="religion"
                  disabled={disabled}
              value={formData.religion}
              onChange={handleChange}
            >
              <option value="">انتخاب کنید</option>
              {religions.map((religion) => (
                <option key={religion.ReligionId} value={religion.ReligionId}>
                  {religion.ReligionName}
                </option>
              ))}
            </select>
            {errors.religion && (
              <small className="error">{errors.religion}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="gender">جنسیت :</label>
            <select
              id="gender"
              name="gender"
                  disabled={isEdit === false ? true : false}
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">انتخاب کنید</option>
              {genderData.map((gender) => (
                <option key={gender.GenderId} value={gender.GenderId}>
                  {gender.GenderName}
                </option>
              ))}
            </select>
            {errors.gender && <small className="error">{errors.gender}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="maritalStatus">وضعیت تاهل :</label>
            <select
              id="maritalStatus"
              name="maritalStatus"
                  disabled={disabled}
              value={formData.maritalStatus}
              onChange={handleChange}
            >
              <option value="">انتخاب کنید</option>
              {marriageData.map((marriage) => (
                <option key={marriage.MarriageId} value={marriage.MarriageId}>
                  {marriage.MarriageName}
                </option>
              ))}
            </select>
            {errors.maritalStatus && (
              <small className="error">{errors.maritalStatus}</small>
            )}
          </div>
        </>
      )}
    </>
  );
};

export default SelectInput;
