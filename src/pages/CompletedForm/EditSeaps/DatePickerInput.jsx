import React from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const DatePickerInput = ({setFormData,formData,errors}) => {
  const handleDateChange = (value) => {
    setFormData({
      ...formData,
      birthDate: convertPersianToEnglish(value.format("YYYY/MM/DD")),
    });
  };
const convertPersianToEnglish = (str) => {
  const persianNumbers = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  const englishNumbers = ['0','1','2','3','4','5','6','7','8','9'];

  return str.replace(/[۰-۹]/g, (w) => englishNumbers[persianNumbers.indexOf(w)]);
};
  return (
    <div className="form-group">
                <label htmlFor="birthDate">تاریخ تولد:</label>
                <DatePicker
                style={{ width: "100%" }}
                  id="birthDate"
                  name="birthDate"
                  calendar={persian}
                  locale={persian_fa}
                  value={formData.birthDate}
                  onChange={handleDateChange}
                  inputClass="custom-date-input"
                  placeholder="تاریخ تولد را انتخاب کنید"
                />
                {errors.birthDate && (
                  <small className="error">{errors.birthDate}</small>
                )}
              </div>
  );
};

export default DatePickerInput;
