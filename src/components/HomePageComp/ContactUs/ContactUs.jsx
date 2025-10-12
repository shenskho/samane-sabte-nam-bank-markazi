import { useNavigate } from "react-router";
import "./ContactUs.scss";
const ContactUs = () => {
  const navigate= useNavigate()
  return (
    <div className="contact-us">
      <div className="contact-us-top">
        <div className="info-section">
          
      
          <div className="info-card">
            <div className="infoCardTitle">
              <span className="icon">شماره تماس:📞</span>
              <span className="text">026-34164600 </span>
            </div>
          </div>

          {/* <div className="info-card">
            <div className="infoCardTitle">
              <span className="icon"> نشانی: 📍</span>
              <span className="text">
                فردیس، حافظیه شمالی،خیابان گلستان ۴۲ـ خیابان شهید سپهبد قاسم سلیمانی ـ پلاک ۱۹۷۲ـ طبقه همکف
              </span>
            </div>
          </div> */}




        </div>

        <div className="form-section">
   
                        <div>
            <h6 className="create-accoun-footer" onClick={() => navigate("/login")}> ورود به حساب کاربری </h6>
          </div>
          {/* <div className="contactUsFormTop">
            <input type="email" placeholder="ایمیل" className="input email" />
            <input
              type="text"
              placeholder="شماره تماس"
              className="input phone"
            />
          </div>
          <input type="text" placeholder="نام" className="input name" />
          <textarea placeholder="پیام شما" className="input message"></textarea>
          <button className="submit-btn">ارسال</button> */}
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
