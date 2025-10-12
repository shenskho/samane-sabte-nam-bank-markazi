import React from "react";

const RadioGroup = ({isChildrenEnabled, formData, handleChange,setGender, errors,disabled }) => {

  const handleGenderChange = (e) => {
    handleChange(e); // مقدار را در formData ذخیره می‌کند
    setGender(e.target.value); // مقدار را در SignUpStepper ذخیره می‌کند
  };

  return (
    <>

      <div className="form-group">
            <label htmlFor="children">تعداد فرزندان:</label>
            <input
              type="number"
              id="children"
              name="children"
              value={formData.children}
              onChange={handleChange}
              min="0"
              disabled={formData.maritalStatus !=="2" && formData.maritalStatus !=="3" || disabled}
              placeholder="تعداد فرزندان خود را وارد کنید"
            />
            {errors.children && (
              <small className="error">{errors.children}</small>
            )}
          </div>
 
    </>
  );
};

export default RadioGroup;
