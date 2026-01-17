import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Input from '@/components/Input'
import { useLoginMutation } from '@/services/authAPI'

interface LoginFormData {
  text: string
  password: string
}

function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState<LoginFormData>({
    text: '',
    password: '',
  })

  // RTK Query login hook
  const [login, { isLoading }] = useLoginMutation()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.text || !formData.password) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      const userData = await login({
        username: formData.text,
        password: formData.password,
      }).unwrap()

      // Save auth info
      localStorage.setItem('accessToken', userData.accessToken)
      localStorage.setItem('currentUser', JSON.stringify(userData))

      toast.success(`Welcome back, ${userData.firstName}!`)
      navigate('/')
    } catch (error: any) {
      toast.error(
        error?.data?.message || 'Invalid username or password'
      )
    }
  }

  return (
    <div>
      <Navbar />

      <div className="min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-600">
              Sign in to your account
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username / Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address || Username
                </label>
                <Input
                  type="text"
                  name="text"
                  placeholder="you@example.com || johndoe"
                  value={formData.text}
                  onChange={handleInputChange}
                />
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <Link
                    to="#"
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-500"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white font-medium py-3 rounded-lg transition-colors"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Social Login (UI only) */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button
                type="button"
                className="p-3 border rounded-lg hover:bg-gray-50"
              >
                Facebook
              </button>
              <button
                type="button"
                className="p-3 border rounded-lg hover:bg-gray-50"
              >
                Google
              </button>
            </div>

            {/* Register */}
            <p className="text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-orange-600 hover:text-orange-700 font-medium"
              >
                Sign up
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
