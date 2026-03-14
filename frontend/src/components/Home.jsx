import React, { useState, useEffect } from 'react';
import NavBar from './Navbar.jsx';
import axios from 'axios';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const ImageContainer = styled.div`
  display: inline-block;
`;

const HeartbeatImage = styled.img`
  max-width: 200px;
  max-height: 200px;
  object-fit: cover;
`;

const HomePage = () => {
  const name = localStorage.getItem("name");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH RESULTS ================= */
  useEffect(() => {
    const fetchResults = async () => {
      try {
        const userEmail = localStorage.getItem('email');
        const userToken = localStorage.accessToken;

        if (!userToken) {
          console.error("No access token found");
          return;
        }
        if (userEmail) {

          const response = await axios.post(
            "http://localhost:8000/user/results", // URL
            { },                  // request body
            {                                      // config (headers)
              headers: {
                Authorization: `Bearer ${userToken}`,
              },
            }
          );


          setResults(response.data);
        }
      } catch (error) {
        console.error(
          "Error fetching results:",
          error.response?.data || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);
  /* ================================================= */

  const [greeting, setGreeting] = useState('');
  const [funFact] = useState(
    'Your heart beats about 100,000 times a day!'
  );

  const [tips] = useState([
    "Explore different assessment forms 📝!",
    "Take the Swift forms for fast and accurate results!",
    "Try the Swift 2.0 form for casual assessment!",
    "Have a medical report ⚕️? Upload and analyze it!",
    "Visit your Profile to check your heart tracking results 🏃!",
    "Find nearby hospitals instantly 😷!",
    "Take the Self-Assessment Test for personalized results!",
  ]);

  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  /* ================= TIP ROTATION ================= */
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % tips.length);
    }, 6000);
    return () => clearInterval(intervalId);
  }, [tips]);
  /* =============================================== */

  /* ================= GREETING ================= */
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? "Good Morning" : hour < 16 ? "Good Afternoon" : "Good Evening"
    );
  }, []);
  /* ============================================ */

  return (
    <>
      <NavBar />

      {/* GREETING SECTION */}
      <section
        className="min-h-screen flex items-center justify-center text-white py-10 px-4 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('Heart.jpg')" }}
      >
        <div className="w-full max-w-4xl">
          <div className="bg-gray-800 rounded-xl shadow-xl p-8 flex flex-col lg:flex-row items-center">

            {/* LEFT TEXT */}
            <div className="flex-1 space-y-4 text-center lg:text-left">
              <h2 className="text-3xl font-bold">
                {greeting}!
              </h2>

              {!loading && results?.previousResults?.length > 0 && (
                <div>
                  <Link to="/results" className="text-white underline font-semibold">
                    <h4>
                      Most Recent Result:{" "}
                      <span
                        className={
                          results.previousResults.at(-1).positive_probability > 70
                            ? "text-red-500"
                            : results.previousResults.at(-1).positive_probability > 40
                              ? "text-yellow-400"
                              : "text-green-400"
                        }
                      >
                        {results.previousResults.at(-1).positive_probability}%
                      </span>
                    </h4>
                  </Link>

                  {/* PROGRESS BAR */}
                  <div className="w-full bg-gray-700 h-3 rounded-full mt-2">
                    <div
                      className={`h-3 rounded-full ${results.previousResults.at(-1).positive_probability > 70
                        ? "bg-red-500"
                        : results.previousResults.at(-1).positive_probability > 40
                          ? "bg-yellow-400"
                          : "bg-green-500"
                        }`}
                      style={{
                        width: `${results.previousResults.at(-1).positive_probability}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <hr className="border-green-600 my-4" />

              <p className="text-lg font-semibold">
                {tips[currentTipIndex]}
              </p>

              <hr className="border-green-600 my-4" />

              <p className="text-lg">
                <b>Fun fact:</b> {funFact}
              </p>
            </div>

            {/* RIGHT IMAGE */}
            <div className="mt-6 lg:mt-0 lg:ml-6">
              <ImageContainer>
                <HeartbeatImage src="pixelheart.gif" alt="heart" />
              </ImageContainer>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN INFO SECTION */}
      <section className="bg-indigo-700 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold mb-4">
              Discover the Future of Heart Health
            </h3>
            <p>
              Explore advanced features designed to help you track and understand your heart health.
            </p>
            <p className="mt-3">
              Upload and analyze medical reports, track your health, and access personalized insights.
            </p>
          </div>

          <div>
            <h3 className="text-2xl font-bold mb-4">
              Begin Your Journey to Heart Wellness
            </h3>
            <p>
              Take our advanced Swift assessment forms and get fast, accurate health insights.
            </p>
            <p className="mt-3">
              Enjoy features like self-assessment, health tracking, and report uploads.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full text-center py-6 border-t border-gray-400 mt-6">
        <p className="text-red-500">
          © Heart Health App By Abdullah Zia
        </p>
      </footer>
    </>
  );
};

export default HomePage;
