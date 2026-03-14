import React from "react";

const VerifyEmail = () => {
  return (
    <div className="bg-green-200 min-h-screen">
      <div className="text-center flex justify-center items-center">
        <div
          className="flex flex-col justify-center items-center shadow-md py-10 lg:py-8 md:py-20 w-full sm:w-3/4 md:w-1/2 lg:w-1/3 bg-amber-50 m-4 sm:m-6 md:m-10 lg:m-20 rounded-lg"
        >
          <h1 className="font-bold text-2xl mt-4 text-green-500">
            ✅ Check Your Email
          </h1>
          <p className="font-mono p-2">
            We've sent you an email verification link, click to continue
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
