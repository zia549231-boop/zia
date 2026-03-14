import React, { useState, useEffect } from 'react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ReactMarkdown from 'react-markdown';
import NavBar from './Navbar.jsx';

const ResultsPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await axios.post(
          'http://localhost:8000/user/results',
          { email: localStorage.getItem('email') },
          { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
        );
        setResults(res.data.previousResults || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const downloadPDF = (id) => {
    const el = document.getElementById(id);
    html2canvas(el).then((canvas) => {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const img = canvas.toDataURL('image/png');
      pdf.addImage(img, 'PNG', 10, 10, 190, 0);
      pdf.save(`${id}.pdf`);
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-20 px-6" style={{backgroundImage: "url('Health.avif')"}}>
      <NavBar />

      <div className="max-w-6xl mx-auto bg-gray-800 rounded-xl p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-2">Previous Assessment Results</h1>
        <p className="text-center text-gray-400 mb-8">Click a result to expand or download</p>

        {loading ? (
          <div className="flex justify-center">
            <div className="h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-6">
            {results.map((result, index) => (
              <div key={index} id={`result-${index}`} className="bg-gray-700 rounded-xl">
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex justify-between items-center px-6 py-4 bg-indigo-600 rounded-xl"
                >
                  <span className="text-xl font-bold">Result {index + 1}</span>
                  <span>{openIndex === index ? '−' : '+'}</span>
                </button>

                {openIndex === index && (
                  <div className="p-6 space-y-4">
                    <button
                      onClick={() => downloadPDF(`result-${index}`)}
                      className="bg-indigo-500 px-4 py-2 rounded hover:bg-indigo-600"
                    >
                      Download PDF
                    </button>

                    <p className="text-lg">
                      Heart Disease Probability:
                      <span className="text-3xl font-bold text-red-400 ml-2">
                        {result.positive_probability}%
                      </span>
                    </p>

                    <div className="w-full bg-gray-600 rounded-full h-4">
                      <div
                        className={`h-4 rounded-full ${
                          result.positive_probability > 70
                            ? 'bg-red-500'
                            : result.positive_probability > 40
                            ? 'bg-yellow-400'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${result.positive_probability}%` }}
                      ></div>
                    </div>

                    {result.generated_text && (
                      <div className="mt-4">
                        <h4 className="text-lg font-semibold">Suggestions</h4>
                        <ReactMarkdown className="prose prose-invert max-w-none">
                          {result.generated_text}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400">No previous results available.</p>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;