import React, { useState, useEffect, useCallback } from "react";
import { FaCheck } from "react-icons/fa";
import "./ExamLocation.scss";
import { api } from "../../../apiService";

const ExamLocation = ({
  onNext,
  handlePreviousStep,
  keepData,
  preRegisterData,
}) => {
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [provinces, setProvinces] = useState([]);

  const [secoundProvince, setSecoundProvince] = useState("");
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailsTerms, setdetailsTerms] = useState(false);
  console.log("preRegisterData", preRegisterData);
  useEffect(() => {
    if (preRegisterData && preRegisterData.GeographyId) {
      setProvince(preRegisterData.GeographyId);
    }
  }, [preRegisterData]);
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const geoResponse = await api.get("/geography/geographies", {
        headers: { DEBUG: true },
      });
      const geoData = geoResponse.data?.Result || [];

      if (Array.isArray(geoData) && geoData.length > 0) {
        const provinces = geoData.filter(
          (item) => item.GeographyParent === null
        );
        setProvinces(provinces);
        setAllGeographies(geoData);

        // If you have default data in preRegisterData, set the selected province here
        if (preRegisterData && preRegisterData.GeographyId) {
          const defaultProvinceExists = provinces.some(
            (p) => p.GeographyId === preRegisterData.GeographyId
          );
          if (defaultProvinceExists) {
            setProvince(preRegisterData.GeographyId);
            // Also call keepData if you want to sync this selection upstream
            keepData(
              preRegisterData.GeographyId,
              "PreRegisterSelectedProvince"
            );
          }
        }
      } else {
        setProvinces([]);
        setAllGeographies([]);
        setError("داده‌های جغرافیایی یافت نشد!");
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("خطا در دریافت داده‌ها!");
    } finally {
      setLoading(false);
    }
  }, [preRegisterData, keepData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleProvinceChange = (e) => {
    const selectedProvinceId = e.target.value;
    keepData(selectedProvinceId, "PreRegisterSelectedProvince");
    setProvince(selectedProvinceId);
  };
  const handleSecoundProvinceChange = (e) => {
    const selectedProvinceId = e.target.value;
    keepData(selectedProvinceId, "PreRegisterSelectedSecoundProvince");

    setSecoundProvince(selectedProvinceId);
  };

  const handleCityChange = (e) => {
    setCity(e.target.value);
    console.log("PreRegisterSelectedProvince", e.target.value);
  };

  // const nextPage =()=>{
  //   keepData(province,"PreRegisterSelectedProvince")
  //   onNext()
  // }

  const isDisabled = !province || !detailsTerms;

  return (
    <div className="location-container">
      <h1 className="title">انتخاب محل آزمون</h1>

      {error && <div className="error">{error}</div>}
      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      )}

      {!loading && !error && (
        <div className="ExamLocation-selections">
          <div className="selection-row">
            <label>انتخاب حوزه :</label>
            <select
              className="select-box"
              value={province}
              onChange={handleProvinceChange}
            >
              <option value="">انتخاب کنید</option>
              {provinces.length > 0 ? (
                provinces.map((province) => (
                  <option
                    key={province.GeographyId}
                    value={province.GeographyId}
                  >
                    {province.GeographyName}
                  </option>
                ))
              ) : (
                <option disabled>داده‌ای یافت نشد</option>
              )}
            </select>
          </div>
          {/* <div className="selection-row">
            <label>انتخاب دوم:</label>
            <select
              className="select-box"
              value={secoundProvince}
              onChange={handleSecoundProvinceChange}
            >

              <option value="">انتخاب کنید</option>
              {provinces.length > 0 ? (
                provinces.filter((item) => item.GeographyPriority === "Y").map((province) => (

                  <option
                    key={province.GeographyId}
                    value={province.GeographyId}  >

                    {province.GeographyName}
                  </option>
                ))
              ) : (
                <option disabled>داده‌ای یافت نشد</option>
              )}
            </select>
          </div> */}
        </div>
      )}

      <ul className="info-list">
        <li>
          <FaCheck className="icon" />
          محل برگزاری آزمون می‌تواند با استان محل سکونت شما متفاوت باشد.
        </li>
        <li>
          <FaCheck className="icon" />
          محل برگزاری آزمون تأثیری در شرایط بومی یا غیربومی بودن شما ندارد.
        </li>
        <li>
          <FaCheck className="icon" />
          آزمون شما در محلی برگزار خواهد شد، که در این بخش انتخاب می‌کنید.
        </li>
      </ul>
      <label className="">
        <input
          type="checkbox"
          checked={detailsTerms}
          style={{ marginLeft: "10px" }}
          onChange={() => setdetailsTerms(!detailsTerms)}
        />
        تایید می شود درصورتی که به هر دلیلی در استان انتخابی ، آزمون برگزار
        نگردد با اطلاع رسانی قبلی محل آزمون به نزدیکترین استان منتقل میگردد
      </label>
      <div className="ExamLocationSubmitBtns">
        <button onClick={handlePreviousStep}>مرحله قبل</button>
        {console.log(secoundProvince)}
        <button
          onClick={onNext}
          className={`submit-button ${isDisabled ? "disabled-button" : ""}`}
          disabled={isDisabled}
        >
          مرحله بعد
        </button>
      </div>
    </div>
  );
};

export default ExamLocation;
