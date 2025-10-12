import React, { useCallback, useState } from "react";
import "./LogInMain.scss";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import LootieAnime from "../../Lootie/loginanim.lottie";
import { useAuth } from "../../AuthContext";

const VerifyLogInMain = () => {
  const location =useLocation()

  const { login } = useAuth();
  const [username, setUsername] = useState("");

  const [animationType, setAnimationType] = useState("default");
  const [animationKey, setAnimationKey] = useState(0);
  const [logError, SetLogError] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setAnimationType("default");
    try {
      const response = await fetch("https://api.iranrtc.com/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          DEBUG: "true",
        },
        body: JSON.stringify({
          UserName: username
      
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      console.log(response);
      const foundUser = await response.json();
      setAnimationType("success");
      setAnimationKey((prevKey) => prevKey + 1);
      setTimeout(() => {
        login(foundUser);
        navigate("/");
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
        <h1>کد تایید را وارد کنید</h1>
        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="نام کاربری"
            className="form-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={animationType === "success"}
          />
      
          {logError ? (
            <span className="error-color">
              رمز عبور یا نام کاربری صحیح نمی باشد!
            </span>
          ) : (
            <></>
          )}
          <div className="form-options">
            <Link className="forgot-password" to="/login">
                  کد به شماره {location.state}  ارسال شد (تغییر شماره) 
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
        <div>
          <DotLottieReact
            key={animationKey}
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

        <p>
       
        </p>
      </div>
    </div>
  );
};

export default VerifyLogInMain;
