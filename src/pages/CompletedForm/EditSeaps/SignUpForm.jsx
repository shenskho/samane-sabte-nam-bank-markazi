import React, { useState, useEffect, useCallback } from "react";
import "./SignUpForm.scss";
import SelectInput from "./SelectInput";
import RadioGroup from "./RadioGroup";
import DatePickerInput from "./DatePickerInput";
import { textInputsDatas } from "../../../components/SignUpFormComp/data";
import { fieldLabels } from "../../../components/SignUpFormComp/data";
import { api } from "../../../apiService";
import { useAuth } from "../../../AuthContext";
import Swal from "sweetalert2";
const SignUpForm = ({
  onNext,
  setGender,
  updateFormData,
  savedData,
  allData,
  children,
  isEdit,
}) => {
  const [formData, setFormData] = useState({});
  const { user, logout } = useAuth();
  const [errors, setErrors] = useState({});
  const [workExperience, setWorkExperience] = useState(false);
  const [isChildrenEnabled, setIsChildrenEnabled] = useState(false);
  const [isEditable, setIsEditable] = useState(false);
  const [provinces, setProvinces] = useState([]);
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
      setFormData({
        firstName: savedData.ProfileFirstName || "",
        lastName: savedData.ProfileLastName || "",
        nationalCode: savedData.ProfileNationalCode || "",
        fatherName: savedData.ProfileFatherName || "",
        idNumber: savedData.ProfileIdNumber || "",
        phone: savedData.ProfileMobileNumber || "",
        gender: savedData.ProfileGenderRef?.GenderId || "",
        birthDate: savedData.ProfileBirthDate || "",
        province: savedData.ProfileBirthCountyRef?.GeographyParent || "",
        city: savedData.ProfileBirthCountyRef?.GeographyId || "",
        maritalStatus: savedData.ProfileMarriageRef?.MarriageId || "",
        religion: savedData.ProfileReligionRef?.ReligionId || "",
        children: ["2", "3"].includes(savedData.ProfileMarriageRef?.MarriageId)
          ? savedData.ProfileChildCount || 0
          : 0,
        childrenProvinces: [],
        childrenCities: [],
      });

      setWorkExperience(savedData.ProfileIsLeftHand === "Y" ? true : false);
      setIsChildrenEnabled(
        ["2", "3"].includes(savedData.ProfileMarriageRef?.MarriageId)
      );
      setGender(savedData.ProfileGenderRef?.GenderId);
    }
  }, [savedData]);
  // useEffect(() => {
  //   if (savedData) {
  //     setFormData((prev) => ({
  //       ...prev,
  //       ...savedData,
  //       children:
  //         savedData.maritalStatus === "2" || savedData.maritalStatus === "3"
  //           ? savedData.children || 0
  //           : 0,
  //     }));
  //     setIsChildrenEnabled(
  //       savedData.maritalStatus === "2" || savedData.maritalStatus === "3"
  //     );
  //     if (savedData.gender) {
  //       setGender(savedData.gender);
  //     }
  //   }
  // }, [savedData, setGender]);

  useEffect(() => {
    if (children?.length) {
      setFormData((prev) => ({
        ...prev,
        ChildProvince: children.map((child) => ({
          province: child.ChildBirthProvinceRef || "",
          city: child.ChildBirthCountyRef || "",
          ChildId: child.ChildId,
          ChildApplicantRef: child.ChildApplicantRef,
          ChildBirthDate: null,
        })),
      }));
    }
    console.log("alskdjlakjsd");
  }, [children]);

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
    if (name === "workExperience") {
      setWorkExperience(value === "true");
    }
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

  const updateChildren = (childprovince, formDatain) => {
    if (childprovince !== 0) {
      let counter = 0;
      childprovince.map(async (item, index) => {
        const response = await api.put(
          `/children/${item.ChildId}`,
          {
            ChildId: item.ChildId,
            ChildApplicantRef: item.ChildApplicantRef,
            ChildBirthProvinceRef: item.province,
            ChildBirthCountyRef: item.city,
            ChildBirthDate: null,
          },
          {
            headers: {
              DEBUG: true,
              UI: true,
              "Content-Type": "application/json",
              Authorization: localStorage.getItem("RayanToken"),
            },
          }
        );
        if (response.data?.Status === 200) {
          counter++;
          console.log("Asdawdawdwwwwwwwwwww", counter === childprovince.length);
          if (counter === childprovince.length) {
            PostData(formDatain);
          }
        }
      });
    } else {
      PostData(formDatain);
    }
  };

  const handleSubmit = (e) => {
    console.log("Asdawdawd", formData);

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

      updateChildren(formData.ChildProvince || 0, formData);
    }
  };

  const PostData = async (data) => {
    console.log(data);
    console.log({
      ProfileId: savedData.ProfileId,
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
    });

    try {
      const params = {
        ProfileId: savedData.ProfileId,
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
        // ProfileNeedsSecretary: "N",
      };

      console.log("PostData params:", params);
      const response = await api.put(
        "/profile/" + savedData.ProfileId,
        [params],
        {
          headers: {
            DEBUG: true,
            UI: true,
            "Content-Type": "application/json",
            Authorization: localStorage.getItem("RayanToken"),
          },
        }
      );

      console.log("PostData response:", response);
      if (!response.data.error && response.data.Status === 200) {
        onNext();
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
      } else {
        setErrors({ api: "کدملی قبلا در سامانه ثبت شده است" });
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
      console.error("Error posting profile data:", err);
      setErrors({ api: "خطا در ارسال داده‌ها به سرور" });
    }
  };

  // const handleToggle = () => {
  //   setWorkExperience(!workExperience);
  // };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit}>
        {isEditable ? (
          <></>
        ) : (
          <button
            type="button"
            className="btn edit-color"
            onClick={() => setIsEditable((prev) => !prev)}
            style={{ marginBottom: "10px" }}
          >
            ویرایش
          </button>
        )}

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
                disabled={
                  ( input.id === "nationalCode"||  input.id === "phone" ||  input.id ===  "lastName"|| input.id === "firstName") && isEdit === false 
                    ? true
                    : !isEditable
                }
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
            disabled={!isEditable}
            errors={errors}
          />
          <SelectInput
            formData={formData}
            handleChange={handleChange}
            disabled={!isEditable}
            errors={errors}
            isEdit={isEdit}
          />
          {formData.maritalStatus === "2" || formData.maritalStatus === "3" ? (
            <RadioGroup
              setGender={setGender}
              formData={formData}
              handleChange={handleChange}
              disabled={!isEditable}
              errors={errors}
              isChildrenEnabled={isChildrenEnabled}
            />
          ) : null}
          <div className="form-group">
            {/* <div className="toggle-container" onClick={handleToggle}>
              <div className={`toggle ${workExperience ? "active" : ""}`}></div>
              <span>{workExperience ? "چپ دست" : "راست دست"}</span>
            </div> */}
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="workExperience"
                  value="false"
                  checked={!workExperience}
                  onChange={() => setWorkExperience(false)}
                  disabled={!isEditable}
                />
                راست دست
              </label>
              <label>
                <input
                  type="radio"
                  name="workExperience"
                  value="true"
                  checked={workExperience}
                  onChange={() => setWorkExperience(true)}
                  disabled={!isEditable}
                />
                چپ دست
              </label>
            </div>
          </div>
        </div>
        <div className="grid-container mt-2">
          {[...Array(Math.min(Number(children?.length), 5))].map((_, index) => {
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
                  disabled={!isEditable}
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
                  disabled={!childProvinceId || !isEditable}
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
          })}
        </div>
        {errors.api && <small className="error">{errors.api}</small>}
        <button type="submit" className="submit-button" disabled={!isEditable}>
          مرحله‌ی بعد
        </button>
      </form>
    </div>
  );
};

export default SignUpForm;
