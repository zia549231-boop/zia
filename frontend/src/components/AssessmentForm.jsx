import React, { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import NavBar from './Navbar.jsx';

const AssessmentForm = () => {
  const [formData, setFormData] = useState({
    age: '', sex: '', cp: '', trestbps: '', chol: '', fbs: '', restecg: '',
    thalach: '', exang: '', oldpeak: '', slope: '', ca: '', thal: '',
  });

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [predictionData, setPredictionData] = useState({
    positiveProbability: null,
    negativeProbability: null,
    generatedText: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const apiUrl = 'http://localhost:8000/user/assessment';
      const userEmail = localStorage.getItem('email');
      const userToken = localStorage.accessToken;

      // Validate required fields
      if (!formData.age || !formData.trestbps || !formData.chol) {
        alert("Please fill Age, Resting BP, and Cholesterol");
        setLoading(false);
        return;
      }

      // Map frontend fields to backend fields
      const payload = {
        age: Number(formData.age),
        bp: Number(formData.trestbps),      // Resting BP
        sugar: Number(formData.chol),       // Cholesterol mapped to sugar
        sex: Number(formData.sex),
        cp: Number(formData.cp),
        fbs: Number(formData.fbs),
        restecg: Number(formData.restecg),
        thalach: Number(formData.thalach),
        exang: Number(formData.exang),
        oldpeak: Number(formData.oldpeak),
        slope: Number(formData.slope),
        ca: Number(formData.ca),
        thal: Number(formData.thal),
        email: userEmail
      };

      const response = await axios.post(apiUrl, payload, {
        headers: { Authorization: `Bearer ${userToken}` }
      });

      setPredictionData({
        positiveProbability: response.data.positive_probability,
        negativeProbability: response.data.negative_probability,
        generatedText: response.data.generated_text,
      });
      setShowModal(true);

    } catch (err) {
      console.error("Submission Error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };


  const handleFindCardiologists = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      window.open(
        `https://www.google.co.in/maps/search/cardiologists+near+me/@${latitude},${longitude},13z`,
        '_blank'
      );
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white px-6 pt-20" style={{ backgroundImage: "url('Heart2.avif')" }}>
      <NavBar />

      <div className="max-w-6xl mx-auto bg-gray-800 p-8 rounded-xl shadow-xl">
        <h2 className="text-3xl font-bold text-center mb-8">Assessment Form – Swift</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Inputs */}
          {[
            ['age', 'Age', 'number'],
            ['trestbps', 'Resting BP', 'number'],
            ['chol', 'Cholesterol', 'number'],
            ['thalach', 'Max Heart Rate', 'number'],
            ['oldpeak', 'Oldpeak', 'number'],
            ['ca', 'Major Vessels', 'number'],
          ].map(([name, label, type]) => (
            <div key={name}>
              <label className="block mb-1 text-sm">{label}</label>
              <input
                type={type}
                name={name}
                value={formData[name]}
                onChange={handleChange}
                className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          ))}

          {/* Selects */}
          {[
            ['sex', 'Sex', ['Female', 'Male']],
            ['cp', 'Chest Pain', ['Typical', 'Atypical', 'Non-anginal', 'Asymptomatic']],
            ['fbs', 'Fasting Sugar', ['No', 'Yes']],
            ['exang', 'Exercise Angina', ['No', 'Yes']],
          ].map(([name, label, options]) => (
            <div key={name}>
              <label className="block mb-1 text-sm">{label}</label>
              <select
                name={name}
                value={formData[name]}
                onChange={handleChange}
                className="w-full p-2 rounded bg-gray-700 border border-gray-600"
                required
              >
                <option value="">Select</option>
                {options.map((o, i) => (
                  <option key={i} value={i}>{o}</option>
                ))}
              </select>
            </div>
          ))}

          <div className="md:col-span-3 flex justify-center mt-6">
            <button
              type="submit"
              className="px-8 py-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Submit
            </button>
          </div>
        </form>
      </div>

      {/* Loading */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
          <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
        </div>
      )}

      {/* Result Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-gray-800 max-w-2xl w-full rounded-xl p-6">
            <h3 className="text-2xl font-bold text-indigo-400 mb-4">Heart Health Result</h3>

            <div className="bg-red-600 p-4 rounded mb-4">
              ⚠️ Results are AI-generated. Consult a cardiologist for confirmation.
            </div>

            <p className="text-lg mb-4">
              Chance of heart disease:
              <span className="text-3xl font-bold text-red-400 ml-2">
                {predictionData.positiveProbability}%
              </span>
            </p>

            <ReactMarkdown
              components={{
                // Apply Tailwind prose classes to all rendered elements
                h1: ({ node, ...props }) => <h1 className="text-2xl font-bold" {...props} />,
                p: ({ node, ...props }) => <p className="mb-4" {...props} />,
                ul: ({ node, ...props }) => <ul className="list-disc pl-5" {...props} />,
              }}
            >
              {predictionData.generatedText}
            </ReactMarkdown>

            <div className="flex flex-wrap gap-4 mt-6">
              {predictionData.positiveProbability > 50 && (
                <button
                  onClick={handleFindCardiologists}
                  className="bg-red-600 px-4 py-2 rounded"
                >
                  Find Cardiologists
                </button>
              )}

              <Link
                to="/results"
                className="bg-gray-600 px-4 py-2 rounded"
              >
                View Previous Results
              </Link>

              <button
                onClick={() => setShowModal(false)}
                className="bg-indigo-600 px-4 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentForm;
