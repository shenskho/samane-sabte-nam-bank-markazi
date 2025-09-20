import React, { useState, useEffect, useCallback } from "react";
import "./JobLocSelect.scss";
import { api } from "../../../apiService";
import { Button } from "react-bootstrap";

const JobLocSelect = ({ onNext, keepData,preRegisterData }) => {
  const [selectedTab, setSelectedTab] = useState("manual");
  const [selectedJob, setSelectedJob] = useState(null);
  const [error, setError] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const ExamId = localStorage.ExamId;
console.log("preRegisterData",preRegisterData)
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        jobLocationResponse,
        executiveBodyResponse,
        jobResponse,
        subRequestResponse,
        permissionExamResponse,
      ] = await Promise.all([
        api.get("/joblocation/joblocations?exam=" + ExamId, {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
            accept: "*/*",
          },
        }),
        api.get("/executivebody/executivebodies", {
          headers: {
            UI: true,
            DEBUG: true,
          },
        }),
        api.get("/job/jobs", {
          headers: {
            UI: true,
            DEBUG: true,
          },
        }),
        api.get("/authqg/authqgs", {
          headers: {
            UI: true,
            DEBUG: true,
          },
        }),
        api.get("/permissionexam/permissionexams", {
          headers: {
            UI: true,
            DEBUG: true,
          },
        }),
      ]);

      const currentPermissionExam = permissionExamResponse.data?.Result || [];
      const filteredRequestIds = Array.from(
        new Set(
          currentPermissionExam
            ?.filter((c) => c.PermissionExamRef?.ExamId === ExamId)
            ?.map((c) => c.PermissionRequestRef?.RequestId) || []
        )
      );
      const currentSubRequest =
        subRequestResponse.data?.Result?.filter((c) =>
          filteredRequestIds.includes(c.AuthQGRequestRef?.RequestId)
        ).map((c) => c.AuthQGJobLocationRef?.JobLocationId) || [];
      console.log(currentSubRequest);
      const jobLocationsData = jobLocationResponse.data?.Result || [];
      console.log(currentSubRequest);
      const filteredJobLocations = jobLocationsData.filter((jobLocation) =>
        currentSubRequest.includes(jobLocation.JobLocationId)
      );
      // const executiveBodiesData = executiveBodyResponse.data?.Result || [];
      // const jobsData = jobResponse.data?.Result || [];

      const executiveBodyMap = new Map(
        jobLocationsData.map((c) => [
          c.JobLocationId,
          c.JobLocationExecutiveBodyRef?.ExecutiveBodyName || "نامشخص",
        ])
      );

      console.log(jobLocationsData);
      const jobMap = new Map(
        jobLocationsData.map((c) => [
          c.JobLocationId,
          c.JobLocationJobRef?.JobName || "نامشخص",
        ])
      );

      // Combine job location data with executive body and job name
      
      const enrichedJobs = jobLocationsData.map((jobLocation) => ({
        id: jobLocation.JobLocationJobRef.JobId,
        code: jobLocation.JobLocationId, // Use JobLocationId as code
        title: jobMap.get(jobLocation.JobLocationId) || "نامشخص",
        location: Array.from(subRequestResponse.data.Result).find(c => c.AuthQGJobLocationRef?.JobLocationId == jobLocation.JobLocationId).AuthQGJobPlace ?? "-",
        executiveBody:
          executiveBodyMap.get(jobLocation.JobLocationId) || "نامشخص",
      }));

      setJobs(enrichedJobs);
          // بارگذاری مقدار پیش فرض اگر موجود است
    if (preRegisterData) {
      // مطابق با ساختار enrichedJobs چک می‌کنیم
      // فرض می‌کنیم preRegisterData.JobLocationId برابر با code است
      const defaultJob = enrichedJobs.find(
        (job) => job.code === preRegisterData.JobLocationId +""
      );
      console.log("aweawe",preRegisterData.JobLocationId)
      console.log("aweawe",enrichedJobs.find(
        (job) => job.code === preRegisterData.JobLocationId +""
      ))
      if (defaultJob) {
        setSelectedJob(defaultJob);
      }
    }

      setLoading(false);
    } catch (err) {
      console.error("خطا در دریافت داده‌ها:", err);
      setError("خطا در دریافت داده‌های شغل‌ها!");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleTabChange = (tab) => {
    setSelectedTab(tab);
    setSelectedJob(null); // پاک کردن انتخاب قبلی
    setError(false);
  };

  const handleNext = () => {
    if (!selectedJob) {
      setError(true);
    } else {
      setError(false);
      keepData(selectedJob, "PreRegisterJobLocationRef");
      onNext();
    }
  };

  if (loading)
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="job-selection">
      <div className="job-location-container-text">
        <h6 className="job-location-container-text-title">  ** قابل توجه **</h6>
        <h6>شماره های مجاور شغل محل های قابل انتخاب با عدد ردیف شغل محل های مندرج در دفترچه ی آزمون مطابقت دارند.</h6>
        <h6 >لازم است جهت انتخاب صحیح شغل محل از شرایط مندرج در جدول شماره 1 دفترچه آزمون اطمینان حاصل نمایید.</h6>
        <a href="assets/pdfs/columns_page1.pdf"   target="_blank">دانلود جدول شماره 1 دفترچه</a>
      </div>

      <div className="tabs">


        <button
          className={selectedTab === "manual" ? "manual active" : "manual"}
          onClick={() => handleTabChange("manual")}
        >
          انتخاب شغل محل توسط داوطلب
        </button>
        {/* <button
          className={selectedTab === "smart" ? "smart active" : "smart"}
          onClick={() => handleTabChange("smart")}
        >
          انتخاب هوشمند شغل محل بر اساس مشخصات داوطلب
        </button> */}
      </div>

      <div className="table-container">
        <table className="job-table">
          <thead>
            <tr>
                   <th>دستگاه</th>
              <th>شغل</th>
         
              <th>محل خدمت</th>
              <th>انتخاب</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                   <td>{job.executiveBody}</td>
                <td>{job.title}</td>
             
                <td>{job.location}</td>
                <td>
                  <input
                    type="radio"
                    name="job"
                     checked={selectedJob?.id === job.id}
                    onChange={() => {
                      console.log(job);
                      setSelectedJob(job);
                      setError(false);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* نمایش اطلاعات شغل انتخاب‌شده */}
      {console.log("selectedJob", selectedJob)}
      {selectedJob && (
        <p className="selected-job-info">
          <strong>شغل محل انتخابی :</strong> {selectedJob.executiveBody} -- {selectedJob.title} -- {selectedJob.location}
        </p>
      )}

      {error && (
        <p className="error-message">لطفاً شغل محل خود را انتخاب کنید.</p>
      )}

       <p className="job-location-container-text-title">*** در صورتی که ردیف های 1 الی 7 شغل محل های مندرج در دفترچه انتخاب گردد ، مورد انتخابی با سهمیه آزاد محاسبه خواهد شد</p>
      <button
        className={`JobLocSelectBtn ${!selectedJob ? "disabled-btn" : ""}`}
        onClick={handleNext}
        disabled={!selectedJob}
      >
        مرحله بعد
      </button>
    </div>
  );
};

export default JobLocSelect;
