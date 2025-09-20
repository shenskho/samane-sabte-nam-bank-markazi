import { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

export const useEducationData = () => {
  const [degrees, setDegrees] = useState([]);
  const [universityTypes, setUniversityTypes] = useState([]);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [degreeRes, uniTypeRes, fieldRes] = await Promise.all([
        api.get("/grade/grades", { headers: { DEBUG: true } }),
        api.get("/universitytype/universitytypes", {
          headers: { DEBUG: true },
        }),
        api.get("/field/fields", { headers: { DEBUG: true, UI: true } }),
      ]);
      console.log("Degrees:", degreeRes.data?.Result);
      console.log("UniversityTypes:", uniTypeRes.data?.Result);
      console.log("Fields:", fieldRes.data?.Result);
      setDegrees(degreeRes.data?.Result || []);
      setUniversityTypes(uniTypeRes.data?.Result || []);
      setFields(fieldRes.data?.Result || []);
    } catch (err) {
      console.error("Error fetching education data:", err);
      setError("خطا در دریافت داده‌های تحصیلی!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { degrees, universityTypes, fields, loading, error };
};
