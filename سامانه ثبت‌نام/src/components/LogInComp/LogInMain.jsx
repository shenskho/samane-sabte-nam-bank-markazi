import React, { useCallback, useState } from "react";
import "./LogInMain.scss";
import { Link, useNavigate } from "react-router-dom";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import LootieAnime from "../../Lootie/loginanim.lottie";
import { useAuth } from "../../AuthContext";
import Swal from "sweetalert2";
import { Col, Row } from "react-bootstrap";
import { IoInformation } from "react-icons/io5";
const LogInMain = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setpassword] = useState("");
  const [animationType, setAnimationType] = useState("default");
  const [animationKey, setAnimationKey] = useState(0);
  const [logError, SetLogError] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setAnimationType("default");
    try {
      const response = await fetch(
        "https://api.iranrtc.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            DEBUG: "true",
          },
          body: JSON.stringify({
            UserName: username,
            UserPass: password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      console.log(response);
      const foundUser = await response.json();
      setAnimationType("success");
      setAnimationKey((prevKey) => prevKey + 1);
      setTimeout(() => {
        Swal.fire({
          title: "ورود به حساب کاربری با موفقیت انجام شد",
          text: "",
          icon: "success",
          showCancelButton: false,
          confirmButtonText: "متوجه شدم",
        }).then((result) => {
          if (!result.isConfirmed) {
            navigate("/", { state: password });
          } else {
            navigate("/", { state: password });
          }
        });

        login(foundUser);

        // navigate("/");
      }, 3000);
      SetLogError(false);
    } catch (error) {
      SetLogError(true);
      setAnimationType("error");
      setAnimationKey((prevKey) => prevKey + 1);
      setTimeout(() => {
        setAnimationType("default");
      }, 2000);
      console.error(error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <h1>ورود به حساب کاربری</h1>
        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="نام کاربری"
            className="form-input"
            value={username}
            style={{ textAlign: "center" }}
            onChange={(e) => setUsername(e.target.value)}
            disabled={animationType === "success"}
          />
          <div style={{ position: "relative", display: "inline-block" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="رمز عبور"
              className="form-input input-password"
              value={password}
              style={{ textAlign: "center"}} // extra space for button
              onChange={(e) => setpassword(e.target.value)}
              disabled={animationType === "success"}
            />

            {/* Show/Hide button */}
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {showPassword ? "👁‍🗨" : "👁"} {/* or use an icon library */}
            </button>
          </div>

          {logError ? (
            <span className="error-color">
              کد ملی یارمز عبور صحیح نمی باشد!
            </span>
          ) : (
            <></>
          )}
          <div className="form-options">
            <Link className="forgot-password" to="/ForgotPassword">
              رمز عبورتان را فراموش کرده‌اید؟
            </Link>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={animationType === "success"}
          >
            {animationType === "success" ? "در حال ورود..." : "ورود"}
          </button>
        </form>
        {/* <div className="login-divider">یا</div> */}

        <div className="register-link">
          <p>
            حساب کاربری ندارید؟
            <Link to="/signUpForm"> ساخت حساب کاربری </Link>
          </p>
        </div>
      </div>
      <div className="login-right">
        <div className="Lock-logo-container">
          <DotLottieReact
            key={animationKey}
            className="Lock-logo"
            id="loginAnim"
            src={
              animationType === "success"
                ? LootieAnime
                : animationType === "error"
                ? "https://lottie.host/89138cb4-e80f-4771-ab37-f8749d088e25/Uky1oW3Iz3.lottie"
                : LootieAnime
            }
            autoplay={animationType !== "default"}
            loop={animationType !== "default"}
          />
        </div>
        <h2 style={{ textAlign: "center" }}>خوش آمدید!</h2>
        <h4 style={{ textAlign: "center" }}>
          برای ورود به حساب کاربری خود، اطلاعات را وارد کنید.
        </h4>
        <p className="some-text" style={{ textAlign: "center" }}>
          با ورود به حساب کاربری، اطلاعات شخصی خود را به‌روز کنید، سوابق
          آزمون‌های خود را مشاهده کنید و وضعیت ثبت‌نام را بررسی کنید. همچنین به
          کارت ورود، اطلاعات ثبت‌نامی و اعلان‌های مهم دسترسی داشته باشید و مراحل
          ثبت‌نام خود را مدیریت کنید.
        </p>
        <div className="Lock-logo-container">
          {" "}
          <h6
            className="info-color"
            onClick={() =>
              Swal.fire({
                title: "<h6>نکات امنیتی</h6>",
                html: `
    <div style="text-align:right; ">
      <p class="warning-note-texts">   1. ترجیحا ‌برای ورود اطلاعات از مرورگر کروم استفاده نمایید. </p>
      <p class="warning-note-texts">2. در صورت استفاده از موبایل و تبلت اعداد را با فونت انگلیسی وارد نمایید</p>
      <p class="warning-note-texts">3. قبل از ورود اطلاعات قسمت راهنمای ثبت نام در دفترچه را مطالعه نمایید.  </p>
         <p class="warning-note-texts">4. نام کاربری و کلمه عبور شما محرمانه می باشد  لذا آن ها را به هیچ عنوان برای شخص دیگری ارسال یا در تماس تلفنی بازگو نکنید.  </p>
          <p class="warning-note-texts">5. از طریق تعقیب پیوند مرکز در موتور های جستجو به آن وارد نشوید.  </p>
           <p class="warning-note-texts">6. مطمئن شوید که وب سایت از رمزنگاری استفاده می کند(ازوجود S پس از http در آدرس سایت اطمینان حاصل نمایید)  </p>
            <p class="warning-note-texts">7. در هنگام هشدار عدم اعتبار گواهی از ادامه عملیات خودداری نموده و مراتب را به مرکز اطلاع دهید  </p>
             <p class="warning-note-texts">8. توصیه می شود از مرورگر های مطمئن و بروز استفاده کنید.  </p>

              <p class="warning-note-texts">9. همواره از نرم افزارهای آنتی ویروس معتبر و بروز شد استفاده نمایید.  </p>
                <p class="warning-note-texts">10. رمز عبور خود را در فواصل زمانی کوتاه تغییر دهید  </p>
                  <p class="warning-note-texts">11. پس از انجام و اتمام کار حتما از سیستم خارج شوید.  </p>
                    <p class="warning-note-texts">12. مرکز هرگز اطلاعات محرمانه شما را از طریق پست الکترونیکی یا تماس تلفنی و پیامک درخواست نمی کند در صورت رخداد این موارد سریعا مراتب را به مرکز اطلاع دهید.  </p>
    </div>
  `,

                showCancelButton: false,
                customClass: {
                  icon: "small-icon",
                  title: "custom-swal-title", // کلاس سفارشی برای آیکون
                },
                confirmButtonText: "متوجه شدم",
              }).then((result) => {
                if (!result.isConfirmed) {
                } else {
                }
              })
            }
          >
            راهنمای ثبت نام
          </h6>
        </div>
      </div>
    </div>
  );
};

export default LogInMain;
