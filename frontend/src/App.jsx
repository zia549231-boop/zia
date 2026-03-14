import HomePage from './components/Home.jsx'
import './App.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import AssessmentForm from './components/AssessmentForm.jsx'
import AssessmentForm2 from './components/AssessmentForm2.jsx'
import ResultsPage from './components/PrevResults.jsx'
import Profile from './components/Profile.jsx'
import Chatbot from './components/ChatBot.jsx'
import Login from './components/Login.jsx';
import Signup from "./components/Signup.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";
import ChangePassword from "./components/ChangePassword.jsx";
import VerifyEmail from "./components/VerifyEmail.jsx";
import Verify from './components/Verify.jsx';
import VerifyOTP from "./components/VerifyOTP.jsx";
import ProtectedRoutes from './components/ProtectedRoutes.jsx'


const router = createBrowserRouter([
  {
    path : "/",
    element :<ProtectedRoutes><HomePage/></ProtectedRoutes> ,
  },
  {
    path : "/login",
    element : <Login/>,
  },
  {
    path : "/signup",
    element : <Signup/>,
  },
  {
    path : "/forgot-password",
    element : <ForgotPassword/>,
  },
  {
    path : "/Change-password",
    element : <ChangePassword/>,
  },
  {
    path : "/Verify",
    element : <VerifyEmail/>,
  },
  {
    path : "/Verify/:token",
    element : <Verify/>,
  },
  {
    path : "/Verify-otp/:email",
    element : <VerifyOTP/>,
  },
  {
    path : "/assessment",
    element : <AssessmentForm/>,
  },
  {
    path : "/assessment2",
    element : <AssessmentForm2/>,
  },
  {
    path : "/results",
    element : <ResultsPage/>,
  },
  {
    path : "/profile",
    element : <Profile/>,
  },
  {
    path : "/chat",
    element : <Chatbot/>,
  },
])
function App() {

  return (
    <>
    <RouterProvider router={router}/>
    </>
  )
}

export default App
