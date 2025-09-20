import { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

export const useGeography = () => {
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGeographies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/geography/geographies", {
        headers: { DEBUG: true },
      });
      const geoData = response.data?.Result || [];
      console.log("GeoData received:", geoData);
      setProvinces(geoData.filter((item) => item.GeographyParent === null));
      setAllGeographies(geoData);
    } catch (err) {
      console.error("Error fetching geographies:", err);
      setError("خطا در دریافت داده‌های جغرافیایی!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGeographies();
  }, [fetchGeographies]);

  const updateCities = (provinceId) => {
    console.log("updateCities called with provinceId:", provinceId); 
    if (!provinceId) {
      setCities([]);
      console.log("Cities reset to empty because provinceId is empty");
      return;
    }
    const filteredCities = allGeographies.filter(
      (city) => String(city.GeographyParent) === String(provinceId)
    );
  
    setCities(filteredCities);
  };

  return { provinces, cities, loading, error, updateCities, allGeographies };
};
