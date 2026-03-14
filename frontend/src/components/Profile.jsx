import React, { useEffect, useState } from 'react';
import axios from 'axios';
import NavBar from '../Components/NavBar';
import { jwtDecode } from 'jwt-decode';

/* ---------------- Progress Bar ---------------- */
const Progress = ({ value, max, label }) => {
  const percent = Math.min((value / max) * 100, 100);

  return (
    <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
      <div
        className="h-4 bg-indigo-500 text-xs text-white flex items-center justify-center transition-all duration-300"
        style={{ width: `${percent}%` }}
      >
        {label}
      </div>
    </div>
  );
};

/* ---------------- Main Component ---------------- */
function Profile() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const name = localStorage.getItem('name');
    const emailFromStorage = localStorage.getItem('email');

    /* ---------- TOKEN SAFETY CHECK ---------- */
    if (!token || typeof token !== 'string') {
      console.error('Token missing');
      setLoading(false);
      return;
    }

    let decoded;
    try {
      decoded = jwtDecode(token);
    } catch (err) {
      console.error('Invalid token:', err);
      setLoading(false);
      return;
    }

    const email = decoded?.email || emailFromStorage;

    setUser({
      fullName: name || 'User',
      email: email || 'Not available',
    });

    /* ---------- FETCH RESULTS ---------- */
    const fetchResults = async () => {
      try {
        const response = await axios.post(
          'http://localhost:9000/api/auth/results',
          { email },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setResults(response.data);
      } catch (error) {
        console.error('Error fetching results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  /* ---------- LOADING ---------- */
  if (loading) {
    return (
      <>
        <NavBar />
        <div className="flex justify-center items-center h-screen text-white">
          Loading...
        </div>
      </>
    );
  }

  /* ---------- NOT LOGGED IN ---------- */
  if (!user) {
    return (
      <>
        <NavBar />
        <div className="flex justify-center items-center h-screen text-red-400">
          Session expired. Please login again.
        </div>
      </>
    );
  }

  return (
    <>
      <NavBar />

      <div className="max-w-6xl mx-auto px-4 mt-10 text-white">
        {/* ---------- PROFILE CARD ---------- */}
        <div className="bg-gray-900 rounded-xl p-6 shadow-lg mb-8">
          <h1 className="text-center text-2xl font-bold mb-4">
            {user.fullName}'s Profile
          </h1>
          <p className="text-gray-300">
            <strong>Full Name:</strong> {user.fullName}
          </p>
          <p className="text-gray-300">
            <strong>Email:</strong> {user.email}
          </p>
        </div>

        {/* ---------- RESULTS ---------- */}
        <div className="bg-gray-900 rounded-xl p-6 shadow-lg">
          <h2 className="text-center text-xl font-semibold mb-6">
            Result Tracker
          </h2>

          {results?.previousResults?.length > 0 ? (
            results.previousResults.map((result, index) => {
              const { trestbps, chol, thalach } = result.user_input || {};

              if (
                trestbps === undefined ||
                chol === undefined ||
                thalach === undefined
              )
                return null;

              return (
                <div
                  key={index}
                  className="bg-gray-800 rounded-xl p-5 mb-6"
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-gray-300">
                      Result {index + 1}
                    </span>
                    <span className="text-indigo-400 font-semibold">
                      Heart Disease Probability:{' '}
                      {result.positive_probability.toFixed(2)}%
                    </span>
                  </div>

                  <div className="mb-4">
                    <h6 className="mb-1">
                      Blood Pressure (mm Hg): {trestbps}
                    </h6>
                    <Progress
                      value={trestbps}
                      max={200}
                      label={`${trestbps} mm Hg`}
                    />
                  </div>

                  <div className="mb-4">
                    <h6 className="mb-1">
                      Serum Cholesterol (mg/dl): {chol}
                    </h6>
                    <Progress
                      value={chol}
                      max={400}
                      label={`${chol} mg/dl`}
                    />
                  </div>

                  <div>
                    <h6 className="mb-1">
                      Maximum Heart Rate Achieved: {thalach}
                    </h6>
                    <Progress
                      value={thalach}
                      max={200}
                      label={thalach}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center text-gray-400">
              No results found.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default Profile;
