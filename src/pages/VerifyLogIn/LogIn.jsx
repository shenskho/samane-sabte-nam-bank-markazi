import React from "react";
import "./LogIn.scss";
import LogInMain from "../../components/LogInComp/VerifyLogInMain";
import NavbarTop from "../../components/HomePageComp/NavbarTop/NavbarTop";
import { Link } from "react-router";
import { IoMdHome } from "react-icons/io";

const LogIn = () => {
  return (
    <div className="logInContainer">
      <NavbarTop hideJobSearch={true} />
      <LogInMain />

      <Link to="/" className="homeBtn">
        <button className="homeBtn" style={{ color: "#fff", fontSize: "20px" }}>
          {/* <IoMdHome /> */}
          خانه
        </button>
      </Link>
    </div>
  );
};

export default LogIn;
