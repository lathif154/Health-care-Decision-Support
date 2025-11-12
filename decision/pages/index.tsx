import type { NextPage } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { Mail, Lock, User, MapPin, Stethoscope, Calendar, Bell } from 'lucide-react'

const Home: NextPage = () => {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Basic validation
      if (!formData.email || !formData.password) {
        alert('Please fill in all required fields')
        setIsLoading(false)
        return
      }

      if (!isLogin && formData.password !== formData.confirmPassword) {
        alert('Passwords do not match')
        setIsLoading(false)
        return
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        alert('Please enter a valid email address')
        setIsLoading(false)
        return
      }

      // Password length validation
      if (formData.password.length < 6) {
        alert('Password must be at least 6 characters long')
        setIsLoading(false)
        return
      }

      // Name validation for registration
      if (!isLogin && (!formData.name || formData.name.trim().length < 2)) {
        alert('Please enter a valid name (at least 2 characters)')
        setIsLoading(false)
        return
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      if (isLogin) {
        // Login logic
        const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
        const user = existingUsers.find((u: any) => u.email === formData.email && u.password === formData.password)
        
        if (!user) {
          alert('Invalid credentials. Please check your email and password.')
          setIsLoading(false)
          return
        }

        // Store user data in localStorage
        const userData = {
          name: user.name,
          email: user.email,
          phone: user.phone,
          isAuthenticated: true,
          id: user.id
        }
        localStorage.setItem('user', JSON.stringify(userData))
        
        // Navigate to dashboard
        router.push('/dashboard')
      } else {
        // Registration logic
        const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
        const userExists = existingUsers.find((u: any) => u.email === formData.email)
        
        if (userExists) {
          alert('An account with this email already exists. Please login instead.')
          setIsLoading(false)
          return
        }

        // Create new user
        const newUser = {
          id: Date.now().toString(),
          name: formData.name.trim(),
          email: formData.email,
          password: formData.password,
          phone: '',
          createdAt: new Date().toISOString()
        }

        // Save to registered users
        const updatedUsers = [...existingUsers, newUser]
        localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers))

        // Auto-login after registration
        const userData = {
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          isAuthenticated: true,
          id: newUser.id
        }
        localStorage.setItem('user', JSON.stringify(userData))

        // Navigate to dashboard
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Authentication error:', error)
      alert(isLogin ? 'Login failed. Please try again.' : 'Registration failed. Please try again.')
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Head>
        <title>Healthcare Decision Support - AI-Powered Medical Assistant</title>
        <meta name="description" content="AI-powered healthcare decision support system" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Stethoscope className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-800">Healthcare Decision Support</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            AI-powered platform to help you find the right healthcare providers and book appointments
          </p>
        </header>

        {/* Main Content */}
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-gray-600">
              {isLogin ? 'Sign in to access your healthcare dashboard' : 'Join our healthcare platform'}
            </p>
            {isLogin && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> You need to register first if you don't have an account
                </p>
              </div>
            )}
          </div>

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your full name"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Confirm your password"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          {/* Toggle Auth Mode */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-blue-600 hover:text-blue-700 font-semibold"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>

        {/* Features Preview */}
        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <MapPin className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Location-Based Search</h3>
            <p className="text-gray-600">Find healthcare providers near your location</p>
          </div>
          
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <Stethoscope className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">AI-Powered Matching</h3>
            <p className="text-gray-600">Get personalized doctor recommendations</p>
          </div>
          
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <Calendar className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Easy Booking</h3>
            <p className="text-gray-600">Book appointments with instant notifications</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
