import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "./BackgroundForm.scss";
import { api } from "../../../../apiService";
import Swal from "sweetalert2";

const schema = yup.object().shape({
  RecordQuranMemorizer: yup.string().notRequired(),
  quota: yup.string().required("لطفاً نوع سهمیه را انتخاب کنید"),
  disabilityType: yup.string().when("quota", {
    is: (val) => val === "2",
    then: (schema) => schema.required("لطفاً نوع معلولیت را مشخص کنید"),
    otherwise: (schema) => schema.notRequired(),
  }),
  needsSecretary: yup.boolean().when("quota", {
    is: (val) => val === "2",
    then: (schema) =>
      schema.required("لطفاً مشخص کنید که آیا به منشی نیاز دارید یا خیر"),
    otherwise: (schema) => schema.notRequired(),
  }),
  quotaExtraOption: yup.string().when("quota", {
    is: (val) => val === "3" || val === "4",
    then: (schema) => schema.required("لطفاً گزینه سهمیه را انتخاب کنید"),
    otherwise: (schema) => schema.notRequired(),
  }),
  militaryStatus: yup.string().when("gender", {
    is: (val) => val === "1",
    then: (schema) => schema.required("لطفاً وضعیت نظام وظیفه را انتخاب کنید"),
    otherwise: (schema) => schema.notRequired(),
  }),
  serviceDuration: yup
    .number()
    .typeError("مدت خدمت باید عدد باشد")
    .when(["gender", "militaryStatus"], {
      is: (gender, militaryStatus) => gender === "1" && militaryStatus === "1",
      then: (schema) =>
        schema
          .required("لطفاً میزان خدمت را به ماه وارد کنید")
          .min(1, "مدت خدمت باید حداقل 1 ماه باشد"),
      otherwise: (schema) => schema.notRequired(),
    })
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : Number(value)
    ),
  serviceEndDate: yup.string().when(["gender", "militaryStatus"], {
    is: (gender, militaryStatus) =>
      gender === "1" &&
      (militaryStatus === "1" ||
        militaryStatus === "2" ||
        militaryStatus === "3"),
    then: (schema) => schema.required("لطفاً تاریخ پایان خدمت را وارد کنید"),
    otherwise: (schema) => schema.notRequired(),
  }),
  workExperience: yup
    .number()
    .typeError("میزان سابقه باید عدد باشد")
    .when("workExperienceEnabled", {
      is: true,
      then: (schema) =>
        schema
          .required("لطفاً میزان سابقه کاری خود را وارد کنید")
          .min(1, "میزان سابقه باید حداقل 1 ماه باشد"),
      otherwise: (schema) =>
        schema
          .nullable()
          .transform((value, originalValue) =>
            originalValue === "" ? 0 : value
          ),
    })
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : Number(value)
    ),
});

const BackgroundForm = ({
  onFinalSubmit,
  handlePreviousStep,
  gender,
  allFormData,
  updateFormData,
  savedData,
}) => {
  const [profileInsertedId, SetprofileInsertedId] = useState(0);
  const [quotaOptions, setQuotaOptions] = useState([]);
  const [quotaDetails, setQuotaDetails] = useState([]);
  const [militaryOptions, setMilitaryOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workExperienceEnabled, setWorkExperienceEnabled] = useState(
    savedData?.workExperienceEnabled || false
  );
  const [needsSecretary, setNeedsSecretary] = useState(
    savedData?.needsSecretary || false
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      quota: savedData?.quota || "",
      disabilityType: savedData?.disabilityType || "",
      needsSecretary: savedData?.needsSecretary || false,
      quotaExtraOption: savedData?.quotaExtraOption || "",
      militaryStatus: savedData?.militaryStatus || "",
      serviceDuration: savedData?.serviceDuration || null,
      serviceEndDate: savedData?.serviceEndDate || "",
      workExperienceEnabled: savedData?.workExperienceEnabled || false,
      workExperience: savedData?.workExperience || null,
    },
    context: { gender: gender || "", workExperienceEnabled },
  });

  const selectedQuota = watch("quota");
  const serviceEndDate = watch("serviceEndDate");
  const militaryStatus = watch("militaryStatus");
  useEffect(() => {
    console.log("Form values:", watch());
    console.log("gender:", gender);
    console.log("savedData:", savedData);
  }, [watch, gender, savedData]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [quotaRes, militaryRes] = await Promise.all([
          api.get("/quota/quotas", { headers: { DEBUG: true, UI: true } }),
          gender === "1"
            ? api.get("/dutystatus/dutystatuses", { headers: { DEBUG: true } })
            : Promise.resolve({ data: { Result: [] } }),
        ]);
        setQuotaOptions(
          quotaRes.data?.Result?.filter(
            (quota) => quota.QuotaParent === null
          ) || []
        );
        setQuotaDetails(quotaRes.data?.Result);
        setMilitaryOptions(militaryRes.data?.Result || []);
      } catch (err) {
        setQuotaOptions([]);
        setMilitaryOptions([]);
        setError("خطا در دریافت داده‌ها!");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [gender]);

  useEffect(() => {
    if (!workExperienceEnabled) {
      setValue("workExperience", 0);
    } else {
      setValue("workExperience", null);
    }
  }, [workExperienceEnabled, setValue]);

  const convertPersianToEnglish = (str) => {
    const persianNumbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    return (
      str?.replace(
        /[۰-۹]/g,
        (w) => englishNumbers[persianNumbers.indexOf(w)]
      ) || ""
    );
  };

  const handleDateChange = (value) => {
    if (value) {
      setValue(
        "serviceEndDate",
        convertPersianToEnglish(value.format("YYYY/MM/DD"))
      );
    }
  };

  const handleNeedsSecretaryToggle = () => {
    const newValue = !needsSecretary;
    setNeedsSecretary(newValue);
    setValue("needsSecretary", newValue);
  };

  const handleToggle = () => {
    const newValue = !workExperienceEnabled;
    setWorkExperienceEnabled(newValue);
    setValue("workExperienceEnabled", newValue);
  };

  const onSubmit = (data) => {
    console.log("Backgroundwwwwwww data:", allFormData);
    updateFormData({ ...data, workExperienceEnabled, needsSecretary }, "step5");
    PostProfileDetails(data, allFormData);
  };

  const PostProfileDetails = async (data, allFormData) => {
    try {
      console.log("PostData params:", allFormData.step1.ApplicantProfileRef);
      const response = await api.post(
        "/profile",
        allFormData.step1.ApplicantProfileRef,
        {
          headers: {
            DEBUG: true,
            UI: true,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("PostData response:", response);
      if (!response.data.error && response.data.Status === 200) {
        SetprofileInsertedId(response.data.Inserted_ID);
        PostData(data, allFormData, response.data.Inserted_ID);
      }
    } catch (err) {
      console.error("Error posting profile data:", err.status);
      if (err.status === 400) {
        const result = `
          <div style="text-align: right; font-family: Arial, sans-serif;">
          <p style="margin: 10px 0; font-size: 1۴px;">کد ملی وارد شده قبلا  در سامانه ثبت نام شده است</p>
            </div>
        `;
        Swal.fire({
          title: "پیغام سیستمی",
          html: result,
          icon: "error",
          confirmButtonText: "بستن",
        }).then((result) => {
          if (result.isConfirmed) {
            window.location.reload();
          }
        });
      } else {
        alert("خطا در ارسال داده‌ها به سرور");
      }
    }
  };

  const PostData = async (data, allFormData, profiID) => {
    try {
      const params = {
        RecordId: 0,
        RecordQuotaRef:
          data.quota !== "3" && data.quota !== "4"
            ? data.quota
            : data.quotaExtraOption,
        ProfileDisabilityDesc: data.disabilityType || null,
        RecordWorkedMonthes: data.workExperience || 0,
        RecordDutyStatusRef: data.militaryStatus || null,
        RecordDutyMonthes: Number(data.serviceDuration) || 0,
        RecordDutyEndDate: data.serviceEndDate,
        RecordPeronalImageRef: allFormData.Files?.profileImage,
        RecordNationaCardImageRef: allFormData.Files?.nationalCard,
        RecordFirstPageIDNImageRef: allFormData.Files?.birthCertPage1,
        RecordSecondPageIDNImageRef: allFormData.Files?.birthCertPage2,
        RecordThirdPageIDNImageRef: allFormData.Files?.birthCertPage3,
        RecordLastPageIDNImageRef: allFormData.Files?.birthCertPage4,
        RecordNeedsSecretary: data.needsSecretary ? "Y" : "N",
        RecordQuranMemorizer: data.RecordQuranMemorizer === "true" ? "Y" : "N",
      };

      const response = await api.post("/record", params, {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
        },
      });

      console.log("BackgroundForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantRecordRef: response.data.Inserted_ID },
          "step5"
        );
        RegisterAccount(response.data.Inserted_ID, profiID);
      }
    } catch (err) {
      console.error("Error posting record data:", err);
    }
  };

  const RegisterAccount = async (RecordId, profiID) => {
    try {
      const params = {
        ApplicantId: 0,
        ApplicantProfileRef: profiID,
        ApplicantEduacationalRef: allFormData.step2?.ApplicantEduacationalRef,
        ApplicantContactRef: allFormData.step3?.ApplicantContactRef,
        ApplicantRecordRef: RecordId,
        children: allFormData.step1.ChildProvince?.map((item) => {
          return {
            ChildId: 0,
            ChildApplicantRef: 0,
            ChildBirthProvinceRef: item.province,
            ChildBirthCountyRef: item.city,
            ChildBirthDate: "",
          };
        }),
      };

      console.log("RegisterAccount params:", params);
      const response = await api.post("/applicant", params, {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
        },
      });

      console.log("RegisterAccount response:", response);
      if (response.data?.Status === 200) {
        const result = `
          <div style="text-align: right; font-family: Arial, sans-serif;">
            <p style="margin: 5px 0;">نام کاربری: ${response.data.UserName}</p>
            <p style="margin: 5px 0;">رمزعبور: Rtc@${response.data.UserName}</p>
            <p style="margin: 10px 0; font-size: 12px;">برای حفظ امنیت اطلاعات خود، لطفاً از طریق حساب کاربری خود، رمز عبور خود را تغییر دهید.</p>
          <p style="margin: 10px 0; font-size: 12px;">لطفا یه بزرگ و کوچک بودن حروف ها در رمز عبور توجه داشته باشید</p>
            </div>
        `;

        Swal.fire({
          title: "ثبت‌نام با موفقیت انجام شد!",
          html: result,
          icon: "success",
          confirmButtonText: "بستن",
        }).then((result) => {
          if (result.isConfirmed) {
            localStorage.removeItem("signupData");
            onFinalSubmit();
          }
        });
      }
    } catch (err) {
      if (err.status === 400) {
        const result = `
          <div style="text-align: right; font-family: Arial, sans-serif;">
          <p style="margin: 10px 0; font-size: 12px;">شماره همراه وارد شده قبلا  در سامانه ثبت نام شده است</p>
            </div>
        `;
        Swal.fire({
          title: "پیغام سیستمی",
          html: result,
          icon: "error",
          confirmButtonText: "بستن",
        }).then((result) => {
          if (result.isConfirmed) {
            localStorage.removeItem("signupData");
            onFinalSubmit();
          }
        });
      }
      console.error("Error registering account:", err);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }
  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="background-form-sj">
      <div className="backgroundFormWrapper">
        <div className="form-group">
          <label>سهمیه:</label>
          <select {...register("quota")}>
            <option value="">انتخاب کنید</option>
            {quotaOptions.map((quota) => (
              <option key={quota.QuotaId} value={quota.QuotaId}>
                {quota.QuotaTitle}
              </option>
            ))}
          </select>
          {errors.quota && <span>{errors.quota.message}</span>}
        </div>
        {selectedQuota === "2" && (
          <>
            <div className="form-group">
              <label>نوع معلولیت:</label>
              <input type="text" {...register("disabilityType")} />
              {errors.disabilityType && (
                <span>{errors.disabilityType.message}</span>
              )}
            </div>
            <div className="form-group">
              <div
                className="toggle-container"
                onClick={handleNeedsSecretaryToggle}
              >
                <div
                  className={`toggle ${needsSecretary ? "active" : ""}`}
                ></div>
                <p className="needsSecretaryP">
                  {needsSecretary ? "نیاز به منشی" : "عدم نیاز به منشی"}
                </p>
              </div>
              {errors.needsSecretary && (
                <span>{errors.needsSecretary.message}</span>
              )}
            </div>
          </>
        )}
        {(selectedQuota === "3" || selectedQuota === "4") && (
          <div className="form-group">
            <label>شامل:</label>
            {console.log("aksghdkjahksjdhas", quotaDetails)}
            {console.log(
              "aksghdkjahksjdhas",
              quotaDetails.filter(
                (item) => item.QuotaParent?.QuotaId === watch().quota
              )
            )}
            <select {...register("quotaExtraOption")}>
              <option value="">انتخاب کنید</option>
              {quotaDetails
                .filter((item) => item.QuotaParent?.QuotaId === watch().quota)
                ?.map((option) => (
                  <option key={option.QuotaId} value={option.QuotaId}>
                    {option.QuotaTitle}
                  </option>
                ))}
            </select>
            {errors.quotaExtraOption && (
              <span>{errors.quotaExtraOption.message}</span>
            )}
          </div>
        )}
        {gender === "1" && (
          <>
            <div className="form-group">
              <label>وضعیت نظام وظیفه:</label>
              <select {...register("militaryStatus")}>
                <option value="">انتخاب کنید</option>
                {militaryOptions.map((status) => (
                  <option key={status.DutyStatusId} value={status.DutyStatusId}>
                    {status.DutyStatusName}
                  </option>
                ))}
              </select>
              {errors.militaryStatus && (
                <span>{errors.militaryStatus.message}</span>
              )}
            </div>

            {militaryStatus === "1" ? (
              <div className="form-group">
                <label>میزان خدمت (ماه):</label>
                <input type="number" placeholder="میزان خدمت ماه " {...register("serviceDuration")} />
                {errors.serviceDuration && (
                  <span>{errors.serviceDuration.message}</span>
                )}
              </div>
            ) : (
              <></>
            )}
            {militaryStatus === "1" ||
            militaryStatus === "3" ||
            militaryStatus === "2" ? (
              <div className="form-group">
                {militaryStatus === "3" || militaryStatus === "2" ? (
                  <label> تاریخ معافیت پزشکی:</label>
                ) : (
                  <label> تاریخ پایان خدمت:</label>
                )}

                <DatePicker
                  calendar={persian}
                  locale={persian_fa}
                  value={serviceEndDate}
                  onChange={handleDateChange}
                  inputClass="custom-date-input"
                  placeholder="تاریخ پایان خدمت را انتخاب کنید"
                />
                {errors.serviceEndDate && (
                  <span>{errors.serviceEndDate.message}</span>
                )}
              </div>
            ) : (
              <></>
            )}
          </>
        )}
        <div className="form-group Experience">
          <div className="toggle-container" onClick={handleToggle}>
            <div
              className={`toggle ${workExperienceEnabled ? "active" : ""}`}
            ></div>
            <p className="workExperienceP">
              {workExperienceEnabled ? "سابقه کار دارم" : "سابقه کار ندارم"}
            </p>
          </div>
        </div>
        <div className="form-group">
          <label>میزان سابقه کار (ماه):</label>
          <input
            type="number"
            {...register("workExperience")}
            disabled={!workExperienceEnabled}
          />
          {errors.workExperience && (
            <span>{errors.workExperience.message}</span>
          )}
        </div>
        <div className="form-group">
          <label className="infoConfirmed">
            <input
              className="m-3 mt-5"
              type="checkbox"
              {...register("RecordQuranMemorizer")}
            />
            اینجانب حافظ قرآن کریم هستم
          </label>
        </div>
      </div>
      <div className="backgroundFormBtns">
        <button onClick={handlePreviousStep} className="submit-btn">
          مرحله قبل
        </button>
        <button type="submit" className="submit-btn">
          تکمیل ثبت‌نام
        </button>
      </div>
    </form>
  );
};

export default BackgroundForm;
