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
import { data, useNavigate } from "react-router";
import { useAuth } from "../../../../AuthContext";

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
    .min(0, "میزان سابقه نمی‌تواند کمتر از 0 ماه باشد")
    .when("workExperienceEnabled", {
      is: true,
      then: (schema) => schema.required("لطفاً میزان سابقه کار را وارد کنید"),
      otherwise: (schema) => schema.notRequired(),
    }),
});

const BackgroundForm = ({
  onFinalSubmit,
  handlePreviousStep,
  gender,
  allFormData,
  updateFormData,
  savedData,
}) => {
  const [quotaOptions, setQuotaOptions] = useState([]);
  const [quotaDetails, setQuotaDetails] = useState([]);
  const [militaryOptions, setMilitaryOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workExperienceEnabled, setWorkExperienceEnabled] = useState(
    savedData?.workExperienceEnabled || false
  );
  const [needsSecretary, setNeedsSecretary] = useState(false);
  // const [needsSecretary, setNeedsSecretary] = useState(
  //   savedData?.needsSecretary || false
  // );
  const navigate = useNavigate();
  console.log("a,mshgdjkabsdasd", savedData);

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
      needsSecretary: savedData?.RecordNeedsSecretary === "Y" ? true : false,
      // اسم موقت برای اون موارد سهمیه ها quotaExtraOption
      quotaExtraOption: savedData?.quotaExtraOption || "",
      militaryStatus: savedData?.militaryStatus || "",
      serviceDuration: savedData?.serviceDuration || 0,
      serviceEndDate: savedData?.serviceEndDate || "",
      workExperienceEnabled: savedData?.RecordDutyMonthes > 0 ? true : false,
      workExperience: savedData?.workExperience || 0,
      RecordQuranMemorizer: savedData.RecordQuranMemorizer,
    },
    context: { gender: gender || "" },
  });

  const selectedQuota = watch("quota");
  const serviceEndDate = watch("serviceEndDate");
  const militaryStatus = watch("militaryStatus");
  const RecordQuranMemorizer = watch("RecordQuranMemorizer");
  const { user, logout } = useAuth();
  useEffect(() => {
    console.log("Form values:", watch());
    console.log("gender:", gender);
    console.log("savedData:", savedData);
  }, [watch, gender, savedData]);

  useEffect(() => {
    if (savedData) {
      console.log("alisolaijsa", savedData.RecordQuotaRe);
      setValue(
        "quota",
        savedData.RecordQuotaRef?.QuotaId === "1" ||
          savedData.RecordQuotaRef?.QuotaId === "2"
          ? savedData.RecordQuotaRef?.QuotaId
          : savedData.RecordQuotaRef.quota?.QuotaId
      );

      setValue(
        "quotaExtraOption",
        savedData.RecordQuotaRef?.QuotaId !== "1" &&
          savedData.RecordQuotaRef?.QuotaId !== "2"
          ? savedData.RecordQuotaRef?.QuotaId
          : 0
      );

      setValue("workExperienceEnabled", savedData.RecordNeedsSecretary);
      setValue("disabilityType", savedData.ProfileDisabilityDesc || "");
      setValue(
        "needsSecretary",
        savedData.RecordNeedsSecretary === "Y" ? true : false
      );
      setValue("serviceDuration", Number(savedData.RecordDutyMonthes) || 0);
      setValue("serviceEndDate", savedData.RecordDutyEndDate || "");
      setValue("workExperience", Number(savedData.RecordWorkedMonthes) || 0);
      setValue(
        "RecordQuranMemorizer",
        savedData.RecordQuranMemorizer === "Y" ? true : false
      );
 

      setValue(
        "militaryStatus",
        savedData.RecordDutyStatusRef != null
          ? String(savedData.RecordDutyStatusRef)
          : ""
      );
      handleToggleEditLoad();
      handleNeedsSecretaryToggleLoad();
    }
  }, [savedData, setValue]);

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
            (quota) => quota?.QuotaParent === null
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

  const isHaveDuty = () => {
    return savedData.RecordDutyMonthes > 0 ? true : false;
  };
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

  const onSubmit = (data) => {
    console.log("Background data:", data);
    updateFormData({ ...data, workExperienceEnabled, needsSecretary }, "step5");
    PostData(data, allFormData);
  };

  const PostData = async (data, allFormData) => {
    console.log("befor try", data);
    try {
      console.log("sadasjhrwqejrnqwrewq", allFormData.Files);
      const params = {
        RecordId: savedData.RecordId,
        RecordQuotaRef:
          data.quota !== "3" && data.quota !== "4"
            ? data.quota
            : data.quotaExtraOption,
        ProfileDisabilityDesc: data.disabilityType || null,
        RecordWorkedMonthes: data.workExperience,
        RecordDutyStatusRef: data.militaryStatus || null,
        RecordDutyMonthes: Number(data.serviceDuration),
        RecordDutyEndDate: data.serviceEndDate,

        RecordPeronalImageRef:
          allFormData.Files?.RecordPeronalImageRef?.UploadID ||
          allFormData.Files?.RecordPeronalImageRef,
        RecordNationaCardImageRef:
          allFormData.Files?.RecordNationaCardImageRef?.UploadID ||
          allFormData.Files?.RecordNationaCardImageRef,
        RecordFirstPageIDNImageRef:
          allFormData.Files?.RecordFirstPageIDNImageRef?.UploadID ||
          allFormData.Files?.RecordFirstPageIDNImageRef,
        RecordSecondPageIDNImageRef:
          allFormData.Files?.RecordSecondPageIDNImageRef?.UploadID ||
          allFormData.Files?.RecordSecondPageIDNImageRef,
        RecordThirdPageIDNImageRef:
          allFormData.Files?.RecordThirdPageIDNImageRef?.UploadID ||
          allFormData.Files?.RecordThirdPageIDNImageRef,
        RecordNeedsSecretary: data.needsSecretary ? "Y" : "N",
        RecordLastPageIDNImageRef:
          allFormData.Files?.RecordLastPageIDNImageRef?.UploadID ||
          allFormData.Files?.RecordLastPageIDNImageRef,
        RecordQuranMemorizer: data.RecordQuranMemorizer === "true" ? "Y" : "N",
        // برای قسمت نیاز به منشی
        // QuotaExtraOption: data.quotaExtraOption || null,
        // برای بخش اضافات سهمیه ها
      };
      console.log("sadasjhrwqejrnqwrewq", params);
      console.log("BackgroundForm params:", params);
      const response = await api.put(`/record/${params.RecordId}`, [params], {
        headers: {
          DEBUG: true,
          UI: true,
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("RayanToken"),
        },
      });

      console.log("BackgroundForm response:", response);
      if (response.data?.Status === 200) {
        updateFormData(
          { ...data, ApplicantRecordRef: response.data.Inserted_Id },
          "step5"
        );

        Swal.fire({
          title: "ویرایش حساب کاربری با موفقیت انجام شد ",
          text: "",
          icon: "success",
          showCancelButton: false,
          confirmButtonText: "خانه",
          cancelButtonText: " ",
        }).then((result) => {
          if (result.isConfirmed) {
            navigate(-1);
          }
          // isHandlingBackRef.current = false;
        });
      } else if (response?.status === 403) {
        const payment = await api.post("auth/logout", {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
          },
        });
        if (payment.status === 200) {
          Swal.fire({
            title: "نشست شما در سامانه به پایان رسیده است",
            text: "لطفا دوباره وارد شوید",
            icon: "warning",
            showCancelButton: false,
            confirmButtonText: "ورود",
          }).then((result) => {
            if (result.isConfirmed) {
              logout();
              window.location.reload();
            } else {
              logout();
              window.location.reload();
            }
          });
        }
      }
    } catch (err) {
      if (err?.status === 403) {
        const payment = await api.post("auth/logout", {
          headers: {
            Authorization: localStorage.getItem("RayanToken"),
          },
        });

        if (payment.status === 200) {
          Swal.fire({
            title: "نشست شما در سامانه به پایان رسیده است",
            text: "لطفا دوباره وارد شوید",
            icon: "warning",
            showCancelButton: false,
            confirmButtonText: "ورود",
          }).then((result) => {
            if (result.isConfirmed) {
              logout();
              window.location.reload();
            } else {
              logout();
              window.location.reload();
            }
          });
        }
      }
      console.error("Error posting record data:", err);
    }
  };

  // const RegisterAccount = async (RecordId) => {
  //   console.log(allFormData);
  //   try {
  //     const params = {
  //       ApplicantId: sa,
  //       ApplicantProfileRef: allFormData.step1?.ApplicantProfileRef,
  //       ApplicantEduacationalRef: allFormData.step2?.ApplicantEduacationalRef,
  //       ApplicantContactRef: allFormData.step3?.ApplicantContactRef,
  //       ApplicantRecordRef: RecordId,
  //     };

  //     console.log("RegisterAccount params:", params);
  //     const response = await api.post("/applicant", params, {
  //       headers: {
  //         DEBUG: true,
  //         UI: true,
  //         "Content-Type": "application/json",
  //       },
  //     });

  //     console.log("RegisterAccount response:", response);
  //     if (response.data?.Status === 200) {
  //       const result = `نام کاربری: [${response.data.data.UserName}]\nرمزعبور: [${response.data.data.UserPass}]`;
  //       Swal.fire({
  //         title: "ثبت‌نام با موفقیت انجام شد!",
  //         text: result,
  //         icon: "success",
  //         confirmButtonText: "بستن",
  //       }).then((result) => {
  //         if (result.isConfirmed) {
  //           localStorage.removeItem("signupData");
  //           onFinalSubmit();
  //         }
  //       });
  //     }
  //   } catch (err) {
  //     console.error("Error registering account:", err);
  //   }
  // };

  const handleToggle = () => {
    const newValue = !workExperienceEnabled;
    setWorkExperienceEnabled(newValue);
    setValue("workExperienceEnabled", newValue);
    setValue("workExperience", newValue ? 0 : 0);
    {
      console.log("laksjdlkasdasd", workExperienceEnabled + "سابقه کار ندارم");
    }
  };
  const handleNeedsSecretaryToggle = () => {
    const newValue = !needsSecretary;
    setNeedsSecretary(newValue);
    console.log("alksdmlakmsdlk", needsSecretary);
    setValue("needsSecretary", newValue);
  };
  const handleNeedsSecretaryToggleLoad = () => {
    const newValue =savedData?.RecordNeedsSecretary === "Y" ? true : false;
    setNeedsSecretary(newValue);
    console.log("alksdmlakmsdlk", newValue);
    setValue("needsSecretary", newValue);
  };

  const handleToggleEditLoad = () => {
    setWorkExperienceEnabled(savedData?.RecordWorkedMonthes > 0 ? true : false);

    setValue(
      "workExperienceEnabled",
      savedData?.RecordWorkedMonthes > 0 ? true : false
    );

    console.log("laksjdlkasdasd", workExperienceEnabled + "سابقه کار ندارم");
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
              <option key={quota?.QuotaId} value={quota?.QuotaId}>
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
                {console.log("needsSecretary", needsSecretary)}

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
            <select {...register("quotaExtraOption")}>
              <option value="">انتخاب کنید</option>
              {/* از گزینه های استاتیک بالا خط259 */}
              {console.log("aksghdkjahksjdhas", quotaDetails)}
              {console.log(
                "aksghdkjahksjdhas",
                quotaDetails.filter(
                  (item) => item.QuotaParent?.QuotaId === watch().quota
                )
              )}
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
                  <option
                    key={status.DutyStatusId}
                    value={String(status.DutyStatusId)}
                  >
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
                <input type="number" {...register("serviceDuration")} />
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
            <div className={`toggle ${workExperienceEnabled ? "active" : ""}`}>
              {console.log(
                "laksjdlkasdasd",
                `toggle ${workExperienceEnabled ? "active" : ""}`
              )}
            </div>
            <p className="workExperienceP">
              {console.log(
                "laksjdlkasdasd",
                workExperienceEnabled ? "سابقه کار دارم" : "سابقه کار ندارم"
              )}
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
          {console.log(RecordQuranMemorizer)}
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
          ویرایش حساب کاربری
        </button>
      </div>
    </form>
  );
};

export default BackgroundForm;
