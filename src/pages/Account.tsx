import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import toast from 'react-hot-toast'
import axios from 'axios'

interface User {
  id?: string
  fullName?: string
  firstName?: string
  lastName?: string
  email?: string
  username?: string
  password?: string
  createdAt?: string
  image?: string
}

function Account() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check if user is logged in
  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('token')
      
      // If there's a token, try to fetch user from API
      if (token) {
        try {
          console.log('Fetching user data from API with token...')
          const response = await axios.get('https://dummyjson.com/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
          
          console.log('API user data:', response.data)
          setCurrentUser(response.data)
          // Update localStorage with fresh data
          localStorage.setItem('currentUser', JSON.stringify(response.data))
          setIsLoading(false)
          return
        } catch (error) {
          console.log('API fetch failed, checking localStorage...', error)
          // If API fails, fall back to localStorage
        }
      }
      
      // Fall back to localStorage
      const user = localStorage.getItem('currentUser')
      if (user) {
        console.log('Using localStorage user data')
        setCurrentUser(JSON.parse(user))
        setIsLoading(false)
      } else {
        // Redirect to login if not authenticated
        toast.error('Please login to access your account')
        navigate('/login')
      }
    }

    fetchUserData()
  }, [navigate])

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('token')
    setCurrentUser(null)
    toast.success('Logged out successfully')
    navigate('/login')
  }

  if (isLoading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return null
  }

  // Get display name from different possible fields
  const displayName = currentUser.fullName || 
                      `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 
                      currentUser.username || 
                      'User'
  
  const displayEmail = currentUser.email || currentUser.username || 'No email'
  const memberSince = currentUser.createdAt 
    ? new Date(currentUser.createdAt).toLocaleDateString() 
    : 'Recently joined'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          {/* Profile Card */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <div className="text-center mb-8">
              <div className="relative inline-block mb-4">
                {currentUser.image ? (
                  <img 
                    src={currentUser.image} 
                    alt="Profile" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-orange-500"
                  />
                ) : (
                  <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center text-4xl text-white border-4 border-orange-600">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{displayName}</h2>
              <p className="text-gray-600">{displayEmail}</p>
            </div>

            {/* User Info */}
            <div className="space-y-4 mb-8">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Account Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Member Since</span>
                    <span className="text-sm font-medium text-gray-900">{memberSince}</span>
                  </div>
                  {currentUser.id && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">User ID</span>
                      <span className="text-sm font-medium text-gray-900">#{currentUser.id}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => toast.error('Edit profile coming soon!')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                >
                  <div className="text-2xl mb-2">✏️</div>
                  <div className="text-sm font-medium text-gray-900">Edit Profile</div>
                </button>
                <button 
                  onClick={() => toast.error('Settings coming soon!')}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
                >
                  <div className="text-2xl mb-2">⚙️</div>
                  <div className="text-sm font-medium text-gray-900">Settings</div>
                </button>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Additional Info Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Recipes</h3>
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-3">📝</div>
              <p>No recipes yet</p>
              <button 
                onClick={() => toast.error('Create recipe feature coming soon!')}
                className="mt-4 text-orange-600 hover:text-orange-700 font-medium"
              >
                Create your first recipe
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Account