import React from "react";
import RegistrationComp from "../../components/RegistrationCompEdit/RegistrationComp";
import NavbarTop from "../../components/HomePageComp/NavbarTop/NavbarTop";
import { IoMdHome } from "react-icons/io";
import { Link } from "react-router";
import "./RegistrationPage.scss";
const Edit = () => {
  return (
    <div>
      <NavbarTop />
      <RegistrationComp />
      <Link to="/">
        <button className="homeBtn" style={{ color: "#fff", fontSize: "20px" }}>
          {/* <IoMdHome /> */}
          خانه
        </button>
      </Link>
    </div>
  );
};

export default Edit;
