import { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

export const useGeographyData = () => {
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/geography/geographies", {
        headers: { DEBUG: true },
      });
      console.log("Geographies:", response.data?.Result); // دیباگ
      const geoData = response.data?.Result || [];
      const provincesData = geoData.filter(
        (item) => item.GeographyParent === null
      );
      const citiesData = geoData.filter(
        (item) => item.GeographyParent !== null
      );
      setProvinces(provincesData);
      setAllGeographies(geoData);
      setCities(citiesData);
      console.log("Provinces:", provincesData); // دیباگ
      console.log("Cities:", citiesData); // دیباگ
      // دیباگ برای شهرهای خراسان رضوی
      console.log(
        "Cities for Khorasan Razavi (GeographyParent: 11):",
        citiesData.filter(
          (city) => city.GeographyParent === "11" || city.GeographyParent === 11
        )
      );
    } catch (err) {
      console.error("Error fetching geography data:", err);
      setError("خطا در دریافت داده‌های جغرافیایی!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { provinces, cities, allGeographies, loading, error };
};
