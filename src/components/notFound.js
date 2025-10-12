import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// import './notfound.scss'
const NotFound = () => {
    const navigate = useNavigate()
    return (
        <div style={{width:'100%',height:'87vh',display:'flex',justifyContent:'center',alignItems:'center'}}>
           
           <div style={{textAlign:'center'}}>
            <h2>

                صفحه ی مورد نظر یافت نشد!
            </h2>
            
            <h3 style={{cursor:'pointer',color:'blue'}} onClick={() => navigate('/')}>بازگشت</h3>
            </div> 
        </div>
    );
};

export default NotFound;
