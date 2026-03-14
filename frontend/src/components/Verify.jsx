import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const Verify = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [status, setStatus] = useState("Verifying...");

  useEffect(() => {
    const VerifyEmail = async () => {
      try {
        const res = await axios.post("http://localhost:8000/user/verify", {}, {
          headers : {
            Authorization : `Bearer ${token}`
          }
        });
        if(res.data.success){
          setStatus("Email Verified Successfully");
          setTimeout(()=>{
            navigate("/login");
          }, 2000)
        }else{
          setStatus("Time out or some issue try again please");
        }
      } catch (error) {
        console.log(error);
        setStatus("Verification failed.Please try later");
      }
    };
    VerifyEmail()
  }, [token, navigate]);
  return (
    <div className="bg-green-200 min-h-screen">
      <div className="text-center flex justify-center items-center">
        <div className="flex flex-col justify-center items-center shadow-md py-5 lg:py-4 md:py-10 w-full sm:w-3/4 md:w-1/2 lg:w-1/3 bg-amber-50 m-4 sm:m-6 md:m-10 lg:m-20 rounded-lg">
          <h1 className="font-bold text-2xl mt-4 text-green-500">{status}</h1>
        </div>
      </div>
    </div>
  );
};

export default Verify;
