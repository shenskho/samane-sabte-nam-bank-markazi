import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./AuthContext";
import ExamInfo from "./pages/ExamInfo/ExamInfo";
import ExamSignUpForm from "./pages/ExamSignUpForm/ExamSignUpForm";
import Home from "./pages/HomePage/Home";
import LogIn from "./pages/LogIn/LogIn";
import ForgotPasswordPage from "./pages/ForgotPasswordPage/ForgotPasswordPage";
import ResetPassPage from "./pages/ForgotPasswordPage/ResetPass/ResetPassPage";
import ProfilePage from "./pages/ProfilePage/ProfilePage";
import ReportForm from "./pages/ReportForm/ReportForm";
import EmploymentTests from "./pages/EmploymentTests/EmploymentTests";
import ReportTracking from "./pages/ReportTracking/ReportTracking";
import RegistrationPage from "./pages/RegistrationPage/RegistrationPage";
import RegistrationPageEdit from "./pages/RegistrationPageEdit/RegistrationPageEdit";
import ForgotPassword from "./components/LogInComp/ForgotPassword/ForgotPassword";
import ChangePassword from "./pages/ChangePassword/ChangePassword";
import ExamInfoSkeleton from "./pages/ExamInfo/ExamInfoSkeleton";
import ExamCardSkeleton from "./pages/EmploymentTests/ExamCardSkeleton";
import CardListSkeleton from "./components/HomePageComp/ExamCardPart/CardListSkeleton";
import Receipt from "./components/SignUpFormComp/SignUpStepper/Receipt/Receipt";
import ApplicantCart from "./components/SignUpFormComp/SignUpStepper/ApplicantCart";
import NotFound from "./components/notFound";
import VerifylogIn from "./pages/VerifyLogIn/LogIn";
import { useEffect } from "react";

function App() {
  // useEffect(() => {
  //   const handleBeforeUnload = (e) => {
  //     // ✅ تابع موردنظر اینجاست
  //     console.log('کاربر داره صفحه رو ترک می‌کنه');
  //     // یا مثلا:
  //     // navigator.sendBeacon('/api/leave', JSON.stringify({ userId: 123 }));
  //     alert("داره میره")

  //     // اگه بخوای هشدار نشون بدی (قدیمی):
  //     // e.preventDefault();
  //     // e.returnValue = '';
  //   };

  //   window.addEventListener('beforeunload', handleBeforeUnload);

  //   return () => {
  //     window.removeEventListener('beforeunload', handleBeforeUnload);
  //   };
  // }, []);

  return (
    <AuthProvider>
      <Routes>
        {localStorage.getItem("RayanToken") == null && (
          <>
            <Route path="/" element={<Home />} />
            <Route
              path="/signUpForm"
              element={
                <ExamSignUpForm
                  title="ساخت حساب کاربری "
                  showNavbar={true}
                  successMessage="ثبت نام با موفقیت انجام شد!"
                  // redirectAfterSubmit={true}
                />
              }
            />

            <Route path="/logIn" element={<LogIn />} />
            <Route path="/VerifylogIn" element={<VerifylogIn />} />
            <Route path="/ForgotPassword" element={<ForgotPassword />} />
            <Route path="/ChangePassword" element={<ChangePassword />} />
            <Route path="/examInfo/:id" element={<ExamInfo />} />

            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/ReportForm" element={<ReportForm />} />
            <Route path="/EmploymentTests" element={<EmploymentTests />} />
            <Route path="/ReportTracking" element={<ReportTracking />} />
            <Route path="/RegistrationPage" element={<RegistrationPage />} />
            <Route
              path="/RegistrationPageEdit"
              element={<RegistrationPageEdit />}
            />
            <Route path="/verify" element={<Receipt />} />
          </>
        )}

        {localStorage.getItem("RayanToken") !== null && (
          <>
            <Route path="/" element={<Home />} />
            <Route
              path="/signUpForm"
              element={
                <ExamSignUpForm
                  title="ساخت حساب کاربری "
                  showNavbar={true}
                  successMessage="ثبت نام با موفقیت انجام شد!"
                  // redirectAfterSubmit={true}
                />
              }
            />
            <Route path="/logIn" element={<LogIn />} />
            <Route path="/ForgotPassword" element={<ForgotPassword />} />
            <Route path="/ChangePassword" element={<ChangePassword />} />
            <Route path="/examInfo/:id" element={<ExamInfo />} />
            <Route path="/VerifylogIn" element={<VerifylogIn />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/ReportForm" element={<ReportForm />} />
            <Route path="/EmploymentTests" element={<EmploymentTests />} />
            <Route path="/ReportTracking" element={<ReportTracking />} />
            <Route path="/RegistrationPage" element={<RegistrationPage />} />
            <Route
              path="/RegistrationPageEdit"
              element={<RegistrationPageEdit />}
            />
            <Route path="/verify" element={<Receipt />} />
            <Route path="/applicantCart" element={<ApplicantCart />} />
          </>
        )}
        {/* Catch-all route for 404s */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
