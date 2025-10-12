import { useState, useEffect, useCallback } from "react";
import { api } from "../../../apiService";

export const useStepFiveData = () => {
  const [quotaOptions, setQuotaOptions] = useState([]);
  const [militaryOptions, setMilitaryOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [quotaRes, militaryRes] = await Promise.all([
        api.get("/quota/quotas", { headers: { DEBUG: true } }),
        api.get("/dutystatus/dutystatuses", { headers: { DEBUG: true } }),
      ]);
      console.log("Quotas:", quotaRes.data?.Result); // دیباگ
      console.log("Military Statuses:", militaryRes.data?.Result); // دیباگ
      const quotasData =
        quotaRes.data?.Result?.filter((quota) => quota.QuotaParent === null) ||
        [];
      setQuotaOptions(quotasData);
      setMilitaryOptions(militaryRes.data?.Result || []);
      console.log("Filtered Quotas:", quotasData); // دیباگ
    } catch (err) {
      console.error("Error fetching step five data:", err);
      setError("خطا در دریافت داده‌های سهمیه و وضعیت نظام وظیفه!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    quotaOptions,
    militaryOptions,
    loading: loading,
    error: error,
  };
};
