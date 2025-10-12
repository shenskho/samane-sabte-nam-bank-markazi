import React from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";

const DatePickerInput = ({ setFormData, formData, errors }) => {
  const today = new DateObject({ calendar: persian, date: new Date() });
  const maxDateObj = today.subtract(18, "years");
  const maxDate = maxDateObj.format("YYYY/MM/DD");

  const defaultDate = formData.birthDate || maxDate;

  const handleDateChange = (value) => {
    if (value) {
      const selectedDate = value.format("YYYY/MM/DD");
      const selectedYear = parseInt(selectedDate.split("/")[0], 10);
      const maxYear = parseInt(maxDate.split("/")[0], 10);
      if (selectedYear > maxYear) {
        setFormData({
          ...formData,
          birthDate: null,
        });
        return;
      }
      setFormData({
        ...formData,
        birthDate: convertPersianToEnglish(selectedDate),
      });
    }
  };

  const convertPersianToEnglish = (str) => {
    const persianNumbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    return str.replace(
      /[۰-۹]/g,
      (w) => englishNumbers[persianNumbers.indexOf(w)]
    );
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
        value={defaultDate}
        onChange={handleDateChange}
        inputClass="custom-date-input"
        placeholder="تاریخ تولد را انتخاب کنید"
        maxDate={maxDate}
      />
      {errors.birthDate && <small className="error">{errors.birthDate}</small>}
      {formData.birthDate &&
        parseInt(formData.birthDate.split("/")[0], 10) >
          parseInt(maxDate.split("/")[0], 10) && (
          <small className="error">کاربر باید حداقل ۱۸ سال سن داشته باشد</small>
        )}
    </div>
  );
};

export default DatePickerInput;
