import React, { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import NavBar from './Navbar.jsx';

const AssessmentForm2 = () => {
  const [formData, setFormData] = useState({
    age: null, alc: null, bmi: null, dia: null, diff: null, frt: null,
    veg: null, gen: 3, hbp: null, hch: null, phy: null,
    sex: null, smk: null, srk: null,
  });

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [predictionData, setPredictionData] = useState({
    positiveProbability: null,
    generatedText: null,
  });

  const labels = {
    age: 'Age', alc: 'Alcohol Consumption', bmi: 'Body Mass Index',
    dia: 'Diabetes Stage', diff: 'Walking Difficulty', frt: 'Fruit Intake',
    veg: 'Vegetable Intake', gen: 'General Health', hbp: 'High BP',
    hch: 'High Cholesterol', phy: 'Physical Activity', sex: 'Sex',
    smk: 'Smoking', srk: 'Stroke History',
  };

  const options = {
    sex: ['Female', 'Male'],
    alc: ['No', 'Yes'],
    diff: ['No', 'Yes'],
    frt: ['No', 'Yes'],
    veg: ['No', 'Yes'],
    hbp: ['No', 'Yes'],
    hch: ['No', 'Yes'],
    phy: ['No', 'Yes'],
    smk: ['No', 'Yes'],
    srk: ['No', 'Yes'],
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value === '' ? null : parseFloat(value)
    });
  };

  const handleRadioChange = (name, value) => {
    setFormData({ ...formData, [name]: parseFloat(value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (formData.age === null || formData.bmi === null || formData.sex === null) {
      alert('Please fill in Age, BMI, and Sex fields');
      return;
    }
    const userEmail = localStorage.getItem('email');
    const userToken = localStorage.accessToken;
    setLoading(true);
    try {
      const response = await axios.post(
        'http://localhost:8000/user/assessment2',
        { ...formData, userEmail },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      setPredictionData({
        positiveProbability: response.data.positive_probability,
        generatedText: response.data.generated_text,
      });
      setShowModal(true);
    } catch (err) {
      console.error('Submission Error:', err.response?.data || err.message);
      alert(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white px-6 pt-20" style={{ backgroundImage: "url('Heart2.avif')" }}>
      <NavBar />

      <div className="max-w-6xl mx-auto bg-gray-800 p-8 rounded-xl shadow-xl">
        <h2 className="text-3xl font-bold text-center mb-10">Assessment Form – Swift 2.0</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Age Select */}
          <div>
            <label className="block mb-2">Age Range</label>
            <select
              name="age"
              value={formData.age || ''}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 border border-gray-600"
              required
            >
              <option value="">Select Age</option>
              {[...Array(10)].map((_, i) => (
                <option key={i} value={i + 1}>{(i + 1) * 10} - {(i + 1) * 10 + 9} years</option>
              ))}
            </select>
          </div>

          {/* General Health Slider */}
          <div>
            <label className="block mb-2">General Health: {formData.gen || 3}</label>
            <input
              type="range"
              name="gen"
              min="1"
              max="5"
              value={formData.gen}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs mt-1">
              <span>Poor</span>
              <span>Fair</span>
              <span>Good</span>
              <span>Very Good</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* BMI Input */}
          <div>
            <label className="block mb-2">Body Mass Index (BMI)</label>
            <input
              type="number"
              name="bmi"
              step="0.1"
              value={formData.bmi || ''}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 border border-gray-600"
              placeholder="Enter BMI"
              required
            />
          </div>

          {/* Radio Button Groups */}
          {Object.keys(options).map((key) => (
            <div key={key} className="bg-gray-700/30 p-4 rounded-lg">
              <label className="block mb-3 font-medium">{labels[key]}</label>
              <div className="flex gap-6">
                {options[key].map((option, index) => (
                  <label key={index} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={key}
                      value={index}
                      checked={formData[key] === index}
                      onChange={() => handleRadioChange(key, index)}
                      className="h-4 w-4 text-indigo-600"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {/* Submit Button */}
          <div className="md:col-span-3 flex justify-center mt-8">
            <button
              type="submit"
              className="px-10 py-3 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition font-semibold"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Assessment'}
            </button>
          </div>
        </form>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Result Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 p-6 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-indigo-400 mb-4">Heart Health Result</h3>

            <div className="bg-red-600/80 p-3 rounded mb-6">
              ⚠️ Results are AI-generated. Consult a cardiologist for confirmation.
            </div>

            <p className="text-lg mb-6">
              Chance of heart disease:
              <span className="text-3xl font-bold text-red-400 ml-2">
                {predictionData.positiveProbability}%
              </span>
            </p>

            {/* FIXED: ReactMarkdown with wrapper div */}
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown>
                {predictionData.generatedText}
              </ReactMarkdown>
            </div>

            <div className="flex flex-wrap gap-4 mt-8 justify-end">
              {predictionData.positiveProbability > 50 && (
                <button
                  onClick={() => {
                    navigator.geolocation.getCurrentPosition((pos) => {
                      const { latitude, longitude } = pos.coords;
                      window.open(
                        `https://www.google.co.in/maps/search/cardiologists+near+me/@${latitude},${longitude},13z`,
                        '_blank'
                      );
                    });
                  }}
                  className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 transition"
                >
                  Find Cardiologists Nearby
                </button>
              )}

              <Link
                to="/results"
                className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-700 transition"
              >
                View Previous Results
              </Link>

              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-700 transition"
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

export default AssessmentForm2;