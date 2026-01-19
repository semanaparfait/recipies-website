import { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { useFetchMeQuery } from '@/services/authAPI'
import toast from 'react-hot-toast';

const Navbar = () => {
  const navigate= useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const { data: userData } = useFetchMeQuery()
    
  const handleLogout = () => {
    localStorage.clear();
    // setUserData(null);
    setIsOpen(false);
    toast.success("Logged out successfully");
    setTimeout(() => {
      window.location.reload();
    }, 500);
    navigate('/');
  };
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gray-800">RecipeHub</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-orange-500 transition-colors font-medium"
            >
              Home
            </Link>
            <Link 
              to="/recipes" 
              className="text-gray-700 hidden hover:text-orange-500 transition-colors font-medium"
            >
              Recipes
            </Link>
            <Link 
              to="/about" 
              className="text-gray-700n hidden hover:text-orange-500 transition-colors font-medium"
            >
              About
            </Link>
          </div>

          {/* Account Button */}
          <div className="flex items-center space-x-4">
            {!userData ? (
              <Link to="/login" className="flex items-center space-x-2 bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-800 transition">
                <span>👤</span>
                <span>Login</span>
              </Link>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center space-x-2 p-1 pr-3 hover:bg-gray-100 rounded-full transition border border-transparent hover:border-gray-200"
                >
                  <img src={userData.image} alt="Profile" className="w-8 h-8 rounded-full bg-gray-200 border border-gray-100 object-cover" />
                  <span className="text-sm font-semibold text-gray-700 hidden sm:block">{userData.firstName}</span>
                  <span className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}>⌄</span>
                </button>

                {isOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50 overflow-hidden animate-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-gray-50 mb-1">
                        <p className="text-xs text-gray-400 font-medium uppercase">My Account</p>
                      </div>
                      <Link to="/dashboard" onClick={() => setIsOpen(false)} className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition">
                        <span>📊</span>
                        <span>Dashboard</span>
                      </Link>
                      <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 w-full text-left transition">
                        <span>🚪</span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              aria-label="Menu"
            >
              <svg 
                className="w-6 h-6 text-gray-700" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M4 6h16M4 12h16M4 18h16" 
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar