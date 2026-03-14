import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NavBar() {
  const [isNavCollapsed, setIsNavCollapsed] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when clicking a link
  const handleLinkClick = () => {
    setIsNavCollapsed(true);
    setDropdownOpen(false);
    setProfileDropdown(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    navigate('/login');
    handleLinkClick();
  };

  const handleFindCardiologists = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsUrl = `https://www.google.com/maps/search/cardiologists+near+me/@${latitude},${longitude},13z`;
        window.open(mapsUrl, '_blank');
      },
      (error) => {
        console.error("Geolocation error:", error);
        // Fallback to generic search
        window.open('https://www.google.com/maps/search/cardiologists+near+me', '_blank');
      }
    );
    handleLinkClick();
  };

  // Check if user is logged in
  const isLoggedIn = localStorage.getItem('accessToken');

  return (
    <nav className={`fixed top-0 left-0 w-full bg-gradient-to-r from-indigo-900 to-indigo-700 text-white shadow-lg z-50 transition-all duration-300 ${scrolled ? 'py-2' : 'py-3'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Logo */}
          <Link 
            to="/" 
            className="text-xl font-bold tracking-wide flex items-center gap-2 hover:opacity-90 transition"
            onClick={handleLinkClick}
          >
            <span className="text-2xl">❤️</span>
            <span className="hidden sm:inline">Heart Health AI</span>
            <span className="sm:hidden">HHAI</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-6">
            {/* Assessment Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="hover:text-indigo-200 transition flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-indigo-800"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                Assessments
                <svg 
                  className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute mt-2 bg-white text-gray-800 rounded-lg shadow-xl w-56 overflow-hidden border border-gray-100">
                  <Link 
                    to="/assessment" 
                    className="block px-4 py-3 hover:bg-indigo-50 transition border-b border-gray-100"
                    onClick={handleLinkClick}
                  >
                    <div className="font-medium">Swift Assessment</div>
                    <div className="text-sm text-gray-500 mt-1">Quick heart health check</div>
                  </Link>
                  <Link 
                    to="/assessment2" 
                    className="block px-4 py-3 hover:bg-indigo-50 transition border-b border-gray-100"
                    onClick={handleLinkClick}
                  >
                    <div className="font-medium">Comprehensive Assessment</div>
                    <div className="text-sm text-gray-500 mt-1">Detailed risk analysis</div>
                  </Link>
                  <Link 
                    to="/results" 
                    className="block px-4 py-3 hover:bg-indigo-50 transition"
                    onClick={handleLinkClick}
                  >
                    <div className="font-medium">Previous Results</div>
                    <div className="text-sm text-gray-500 mt-1">View your history</div>
                  </Link>
                </div>
              )}
            </div>

            {/* Chatbot */}
            <Link
              to="/chat"
              className="hover:text-indigo-200 transition px-3 py-2 rounded-lg hover:bg-indigo-800"
              onClick={handleLinkClick}
            >
              ChatBot
            </Link>

            {/* Find Cardiologist */}
            <button
              onClick={handleFindCardiologists}
              className="hover:text-indigo-200 transition flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Find Doctors
            </button>
          </div>

          {/* Profile/Login Desktop */}
          <div className="hidden lg:flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setProfileDropdown(!profileDropdown)}
                  className="flex items-center space-x-2 hover:opacity-90 transition"
                >
                  <img
                    src="https://th.bing.com/th/id/OIP.58z9A9My8wXP8T2pM18stgAAAA?w=238&h=250&rs=1&pid=ImgDetMain"
                    alt="Profile"
                    className="w-10 h-10 rounded-full border-2 border-white object-cover"
                  />
                  <svg 
                    className={`w-4 h-4 transition-transform ${profileDropdown ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {profileDropdown && (
                  <div className="absolute right-0 mt-2 bg-white text-gray-800 rounded-lg shadow-xl w-48 overflow-hidden border border-gray-100">
                    <Link 
                      to="/profile" 
                      className="block px-4 py-3 hover:bg-indigo-50 transition border-b border-gray-100"
                      onClick={handleLinkClick}
                    >
                      <div className="font-medium">My Profile</div>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 hover:bg-red-50 transition text-red-600"
                    >
                      <div className="font-medium flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-white text-indigo-700 px-6 py-2 rounded-full font-medium hover:bg-indigo-50 transition shadow-md"
                onClick={handleLinkClick}
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsNavCollapsed(!isNavCollapsed)}
            className="lg:hidden focus:outline-none p-2 hover:bg-indigo-800 rounded-lg transition"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isNavCollapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden ${isNavCollapsed ? 'hidden' : 'block'} pt-4 pb-6`}>
          <div className="space-y-2">
            {/* Mobile Assessment Dropdown */}
            <div className="border-b border-indigo-800 pb-2">
              <div className="font-medium px-2 py-2">Assessments</div>
              <div className="pl-4 space-y-1">
                <Link
                  to="/assessment"
                  className="block px-3 py-2 rounded-lg hover:bg-indigo-800 transition"
                  onClick={handleLinkClick}
                >
                  Swift Assessment
                </Link>
                <Link
                  to="/assessment2"
                  className="block px-3 py-2 rounded-lg hover:bg-indigo-800 transition"
                  onClick={handleLinkClick}
                >
                  Comprehensive Assessment
                </Link>
                <Link
                  to="/results"
                  className="block px-3 py-2 rounded-lg hover:bg-indigo-800 transition"
                  onClick={handleLinkClick}
                >
                  Previous Results
                </Link>
              </div>
            </div>

            {/* Mobile Chatbot */}
            <Link
              to="/chat"
              className="block px-3 py-3 rounded-lg hover:bg-indigo-800 transition border-b border-indigo-800"
              onClick={handleLinkClick}
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Chat with Dr. Lucas
              </div>
            </Link>

            {/* Mobile Find Cardiologist */}
            <button
              onClick={handleFindCardiologists}
              className="w-full text-left px-3 py-3 rounded-lg hover:bg-indigo-800 transition border-b border-indigo-800"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Find Nearby Cardiologists
              </div>
            </button>

            {/* Mobile Profile/Auth */}
            <div className="pt-4">
              {isLoggedIn ? (
                <>
                  <Link
                    to="/profile"
                    className="block px-3 py-3 rounded-lg hover:bg-indigo-800 transition mb-2"
                    onClick={handleLinkClick}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src="https://th.bing.com/th/id/OIP.58z9A9My8wXP8T2pM18stgAAAA?w=238&h=250&rs=1&pid=ImgDetMain"
                        alt="Profile"
                        className="w-8 h-8 rounded-full border border-white"
                      />
                      My Profile
                    </div>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-3 rounded-lg hover:bg-red-900 transition text-red-300"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </div>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="block bg-white text-indigo-700 text-center font-medium px-6 py-3 rounded-full hover:bg-indigo-50 transition shadow-md"
                  onClick={handleLinkClick}
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}