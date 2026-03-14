import { useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";

export default function OTPVerification() {
  const [otp, setOtp] = useState(new Array(6).fill("")); // 6-digit OTP
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);
  const navigate = useNavigate();
  const {email} = useParams();

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/, ""); // only numbers
    if (!val) return;

    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // focus next input
    if (index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      if (index > 0) {
        inputsRef.current[index - 1].focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      toast.error("OTP must be 6 digits");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`http://localhost:8000/user/verifyOtp/${email}`, { otp: otpValue });
      if (res.data.success) {
        toast.success(res.data.message);
        setTimeout(()=>{
            navigate(`/change-password/${email}`);
        }, 2000);
      } else {
        toast.error(res.data.message || "Invalid OTP");
      }
    } catch (err) {
      console.log(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-800 flex flex-col justify-center items-center text-white">
      <h1 className="text-3xl font-bold text-green-500">OTP Verification</h1>
      <p className="mt-2 text-sm">Enter the 6-digit OTP sent to your email</p>

      <form
        className="bg-white text-black max-w-md w-full mt-5 p-6 rounded-lg shadow-lg flex flex-col items-center"
        onSubmit={handleSubmit}
      >
        <div className="flex justify-between gap-2 mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={digit}
              ref={(el) => (inputsRef.current[index] = el)}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-12 h-12 text-center text-xl border rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white py-2 rounded-xl mt-4 flex items-center justify-center ${
            loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </button>
      </form>
    </div>
  );
}
