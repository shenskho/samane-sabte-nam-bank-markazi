import React, { useState, useEffect, useCallback } from "react";
import "./SignUpForm.scss";
import SelectInput from "./SelectInput";
import RadioGroup from "./RadioGroup";
import DatePickerInput from "./DatePickerInput";
import { textInputsDatas } from "./data";
import { fieldLabels } from "./data";
import { api } from "../../apiService";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
const SignUpForm = ({ onNext, setGender, updateFormData, savedData }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    nationalCode: "",
    fatherName: "",
    idNumber: "",
    phone: "",
    gender: "",
    birthDate: "",
    province: "",
    city: "",
    maritalStatus: "",
    religion: "",
    children: 0,
    childrenProvinces: [],
    childrenCities: [],
    ...savedData,
  });
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [workExperience, setWorkExperience] = useState(false);
  const [isChildrenEnabled, setIsChildrenEnabled] = useState(false);
  const [ChildProvince, SetChildProvince] = useState();
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [allGeographies, setAllGeographies] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [geoResponse] = await Promise.all([
        api.get("/geography/geographies", { headers: { DEBUG: true } }),
      ]);
      const geoData = geoResponse.data?.Result || [];
      if (Array.isArray(geoData) && geoData.length > 0) {
        setProvinces(geoData.filter((item) => item.GeographyParent === null));
        setAllGeographies(geoData); // 👈 اضافه کردن این خط مهمه
      } else {
        setProvinces([]);
        setAllGeographies([]); // 👈 خالی کن تا با داده قدیمی پر نشه
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      console.log("خطا در دریافت داده‌ها!");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (savedData) {
      setFormData((prev) => ({
        ...prev,
        ...savedData,
        children:
          savedData.maritalStatus === "2" || savedData.maritalStatus === "3"
            ? savedData.children || 0
            : 0,
      }));
      setIsChildrenEnabled(
        savedData.maritalStatus === "2" || savedData.maritalStatus === "3"
      );
      if (savedData.gender) {
        setGender(savedData.gender);
      }
    }
  }, [savedData, setGender]);

  const isPersianText = (text) => /^[\u0600-\u06FF\s]+$/.test(text);
  const isValidIdNumber = (idNumber) =>
    /^\d{1,10}$/.test(idNumber) && !/^0+$/.test(idNumber);
  const isValidPhoneNumber = (phone) => /^09[0-9]{9}$/.test(phone);

  const isValidIranianNationalCode = (nationalCode) => {
    if (!/^\d{10}$/.test(nationalCode)) return false;
    let checkDigit = parseInt(nationalCode[9]);
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(nationalCode[i]) * (10 - i);
    }
    let remainder = sum % 11;
    let calculatedCheckDigit = remainder < 2 ? remainder : 11 - remainder;
    return checkDigit === calculatedCheckDigit;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      if (name === "maritalStatus") {
        setIsChildrenEnabled(value === "2" || value === "3");
        if (value !== "2" && value !== "3") {
          updatedData.children = 0;
        }
      }
      return updatedData;
    });

    if (name === "gender") {
      setGender(value);
    }

    if (name === "workExperience") {
      setWorkExperience(value === "true");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    Object.keys(formData).forEach((key) => {
      if (
        !formData[key] &&
        key !== "children" &&
        key !== "ApplicantProfileRef"
      ) {
        newErrors[key] = `وارد کردن ${fieldLabels[key] || key} الزامی است.`;
      }
    });

    ["firstName", "lastName", "fatherName"].forEach((field) => {
      if (formData[field] && !isPersianText(formData[field])) {
        newErrors[
          field
        ] = `لطفاً ${fieldLabels[field]} با حروف فارسی نوشته شود.`;
      }
    });

    if (!isValidIranianNationalCode(formData.nationalCode)) {
      newErrors.nationalCode = "کد ملی نامعتبر است.";
    }

    if (!isValidIdNumber(formData.idNumber)) {
      newErrors.idNumber = "شماره شناسنامه نامعتبر است.";
    }

    if (!isValidPhoneNumber(formData.phone)) {
      newErrors.phone = "شماره همراه نامعتبر است.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      console.log("Errors found:", newErrors);
    } else {
      setErrors({});
      console.log("Form data before submit:", formData);
      updateFormData(formData, "step1");

      PostData(formData);
      //
    }
  };

  const checkNationalCodeAndPhoneNumber = async (
    nationalCode,
    phoneNumber,
    data
  ) => {
    try {
      console.log("asdasdasdassd:", nationalCode + "|" + phoneNumber);
      const response = await api.post(
        "/auth/checknationalcode",
        {
          NationalCode: nationalCode,
          PhoneNumber: phoneNumber,
        },
        {
          headers: {
            DEBUG: true,
            UI: true,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("asdasdasdassd", response);

      if (response.data.Status === 200) {
        if (response.data.NationalCode) {
          Swal.fire({
            title: "  کد ملی وارد شده قبلا ثبت نام شده است ",
            text: "در صورتی که به شماره تلفن همراه که با این کد ملی  قبلا ثبت نام نموده اید دسترسی دارید میتوانید با استفاده از بازیابی رمز عبور وارد شوید ",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "بازیابی رمز عبور",
            denyButtonText: "اصلاح کد ملی",
            cancelButtonText: "ورود به حساب کاربری",
            showDenyButton: true,
          }).then((result) => {
            console.log("messageStatus", result);
            if (result.isConfirmed) {
              navigate("/ForgotPassword");
            } else if (result.isDenied) {
            }
            if (result.isDismissed) {
              navigate("/logIn");
            }
          });
        } else if (response.data.PhoneNumber) {
          Swal.fire({
            title: "  شماره همراه  وارد شده قبلا ثبت نام شده است ",
            text: "در صورتی که به كد ملی که با این شماره تلفن همراه قبلا ثبت نام نموده اید دسترسی دارید میتوانید با استفاده از بازیابی رمز عبور وارد شوید ",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "بازیابی رمز عبور",
            denyButtonText: "اصلاح شماره همراه",
            cancelButtonText: "ورود به حساب کاربری",
            showDenyButton: true,
          }).then((result) => {
            console.log("messageStatus", result);
            if (result.isConfirmed) {
              navigate("/ForgotPassword");
            } else if (result.isDenied) {
            }
            if (result.isDismissed) {
              navigate("/logIn");
            }
          });
        } else if (
          response.data.PhoneNumber === false &&
          response.data.NationalCode === false
        ) {
          const response = await api.post(
            "/profile/send-verification",
            {
              ProfileNationalCode: nationalCode,
              ProfileMobileNumber: phoneNumber,
            },
            {
              headers: {
                DEBUG: true,
                UI: true,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("asdasdasdassd", response);

          if (response.data.Status === 200) {
            Swal.fire({
              title: "کد تأیید را وارد کنید",
              input: "text",
              html: "کد تایید به شماره تلفن همراه شما ارسال شده است.<br>لطفاً آن را وارد نمایید<br> در کلیه مراحل آزمون از ثبت نام تا اعلام نتایج به این شماره تلفن همراه باید دسترسی داشته باشید.",

              inputPlaceholder: "مثال: 123456",
              inputAttributes: {
                maxlength: 6,
                autocapitalize: "off",
                autocorrect: "off",
                dir: "ltr",
              },
              showCancelButton: true,
              confirmButtonText: "تأیید",
              cancelButtonText: "انصراف",
              preConfirm: (code) => {
                // Convert Persian & Arabic-Indic digits to English digits
                code = code
                  .replace(/[\u06F0-\u06F9]/g, (d) =>
                    String.fromCharCode(d.charCodeAt(0) - 1728)
                  )
                  .replace(/[\u0660-\u0669]/g, (d) =>
                    String.fromCharCode(d.charCodeAt(0) - 1584)
                  );

                if (!code) {
                  Swal.showValidationMessage("لطفاً کد را وارد کنید");
                } else if (!/^\d{6}$/.test(code)) {
                  Swal.showValidationMessage("کد باید ۶ رقم باشد");
                }
                return code;
              },
            }).then(async (result) => {
              if (result.isConfirmed) {
                const enteredCode = result.value;
                console.log("کد وارد شده:", enteredCode);

                const response = await api.post(
                  "/profile/verify-code",
                  {
                    ProfileNationalCode: nationalCode,
                    ProfileMobileNumber: phoneNumber,
                    verification_code: enteredCode,
                  },
                  {
                    headers: {
                      DEBUG: true,
                      UI: true,
                      "Content-Type": "application/json",
                    },
                  }
                );
                console.log("asdasdasdassd", response);

                if (response.data.Status === 200) {
                  updateFormData(
                    {
                      ...data,
                      ApplicantProfileRef: {
                        ProfileId: 0,
                        ProfileFirstName: data.firstName,
                        ProfileLastName: data.lastName,
                        ProfileMobileNumber: data.phone,
                        ProfileFatherName: data.fatherName,
                        ProfileGenderRef: data.gender,
                        ProfileNationalCode: data.nationalCode,
                        ProfileIdNumber: data.idNumber,
                        ProfileBirthDate: data.birthDate,
                        ProfileReligionRef: data.religion,
                        ProfileBirthCountyRef: data.city || 1,
                        ProfileMarriageRef: data.maritalStatus,
                        ProfileChildCount: data.children,
                        ProfileIsLeftHand: workExperience ? "Y" : "N",
                        verification_code: enteredCode,
                      },
                    },
                    "step1"
                  );
                  onNext();
                  // 🔻 send the code to your backend here:
                  // api.post("/verify", { code: enteredCode })
                }
              }
            });
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const PostData = async (data) => {
    checkNationalCodeAndPhoneNumber(data.nationalCode, data.phone, data);
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit}>
        <div className="grid-container">
          {textInputsDatas.map((input) => (
            <div key={input.id} className="form-group">
              <label htmlFor={input.id}>{input.label}:</label>
              <input
                type={input.type}
                id={input.id}
                name={input.id}
                value={formData[input.id]}
                onChange={handleChange}
                placeholder={`${input.label} خود را وارد کنید`}
              />
              {errors[input.id] && (
                <small className="error">{errors[input.id]}</small>
              )}
            </div>
          ))}
          <DatePickerInput
            formData={formData}
            setFormData={setFormData}
            errors={errors}
          />
          <SelectInput
            formData={formData}
            handleChange={handleChange}
            errors={errors}
          />
          {formData.maritalStatus === "2" || formData.maritalStatus === "3" ? (
            <RadioGroup
              setGender={setGender}
              formData={formData}
              handleChange={handleChange}
              errors={errors}
              isChildrenEnabled={isChildrenEnabled}
            />
          ) : null}
          <div className="form-group">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="workExperience"
                  value="false"
                  checked={!workExperience}
                  onChange={handleChange}
                />
                راست دست
              </label>
              <label>
                <input
                  type="radio"
                  name="workExperience"
                  value="true"
                  checked={workExperience}
                  onChange={handleChange}
                />
                چپ دست
              </label>
            </div>
          </div>
        </div>
        <div className="grid-container mt-2"> {formData?.children>0?<p>این قسمت پس از ثبت قابل ویرایش نمی باشد.</p>:<></>}</div>
        <div className="grid-container mt-2">
         
          
          {[...Array(Math.min(Number(formData.children), 5))].map(
            (_, index) => {
              // مقدار استان و شهر انتخاب شده برای هر بچه
              const childProvinceId =
                formData.ChildProvince?.[index]?.province || "";
              const childCityId = formData.ChildProvince?.[index]?.city || "";

              // شهرهای فیلتر شده بر اساس استان انتخاب شده برای هر بچه
              const filteredCities = allGeographies.filter(
                (city) =>
                  String(city.GeographyParent?.GeographyId) ===
                  String(childProvinceId)
              );

              return (
                <div key={index} className="form-group">
                  <label>استان تولد فرزند {index + 1}:</label>
                  <select
                    name={`ChildProvince_${index}`}
                    value={childProvinceId}
                    onChange={(e) => {
                      const newChildProvince = formData.ChildProvince
                        ? [...formData.ChildProvince]
                        : [];
                      if (!newChildProvince[index])
                        newChildProvince[index] = { province: "", city: "" };
                      newChildProvince[index].province = e.target.value;
                      // هر وقت استان تغییر کرد، شهرش رو پاک کنیم
                      newChildProvince[index].city = "";
                      setFormData((prev) => ({
                        ...prev,
                        ChildProvince: newChildProvince,
                      }));
                    }}
                  >
                    <option value="">انتخاب کنید</option>
                    {provinces.map((province) => (
                      <option
                        key={province.GeographyId}
                        value={province.GeographyId}
                      >
                        {province.GeographyName}
                      </option>
                    ))}
                  </select>

                  <label>شهر تولد فرزند {index + 1}:</label>
                  <select
                    name={`ChildCity_${index}`}
                    value={childCityId}
                    onChange={(e) => {
                      const newChildProvince = formData.ChildProvince
                        ? [...formData.ChildProvince]
                        : [];
                      if (!newChildProvince[index])
                        newChildProvince[index] = { province: "", city: "" };
                      newChildProvince[index].city = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        ChildProvince: newChildProvince,
                      }));
                    }}
                    disabled={!childProvinceId}
                  >
                    <option value="">انتخاب کنید</option>
                    {filteredCities.map((city) => (
                      <option key={city.GeographyId} value={city.GeographyId}>
                        {city.GeographyName}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }
          )}
        </div>
        {errors.api && <small className="error">{errors.api}</small>}
        <button type="submit" className="submit-button">
          مرحله‌ی بعد
        </button>
      </form>
    </div>
  );
};

export default SignUpForm;
