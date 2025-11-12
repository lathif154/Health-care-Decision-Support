import { NextPage } from 'next'
import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { MapPin, User, LogOut, Search, Stethoscope, Calendar, Bell } from 'lucide-react'
import NotificationService from '../components/NotificationService'

const Dashboard: NextPage = () => {
  const router = useRouter()
  const [user, setUser] = useState({ name: 'John Doe', email: 'john@example.com' })
  const [currentLocation, setCurrentLocation] = useState('')
  const [selectedLocation, setSelectedLocation] = useState({
    country: '',
    state: '',
    city: ''
  })
  const [locationMode, setLocationMode] = useState<'current' | 'manual'>('current')
  const [disease, setDisease] = useState('')
  // Doctor type for the doctors state
  type Doctor = {
    id: number
    name: string
    specialty: string
    hospital: string
    hospitalAddress: string
    address: string
    phone: string
    email: string
    rating: number
    distance: string
    experience: string
    consultationFee: string
    availability: string
    languages: string[]
  }

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/')
      return
    }

    try {
      const parsedUser = JSON.parse(userData)
      if (parsedUser.isAuthenticated) {
        setUser({ name: parsedUser.name, email: parsedUser.email })
      } else {
        router.push('/')
      }
    } catch (error) {
      router.push('/')
    }

    // Get current location only if current location mode is selected
    if (locationMode === 'current' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you'd reverse geocode this to get city/state
          setCurrentLocation('Current Location Detected')
          
          // Add notification about location detection
          setTimeout(() => {
            if ((window as any).addNotification) {
              (window as any).addNotification({
                type: 'appointment',
                title: 'Location Detected!',
                message: 'Your current location has been detected. You can now search for nearby doctors.',
                read: false
              })
            }
          }, 1000)
        },
        (error) => {
          console.log('Location access denied')
          setCurrentLocation('Location access denied')
        }
      )
    }
  }, [router, locationMode])

  const handleLogout = () => {
    // Clear user data and redirect to login
    localStorage.removeItem('user')
    router.push('/')
  }

  const searchDoctors = () => {
    if (!disease.trim()) {
      alert('Please enter a disease or condition to search for doctors.')
      return
    }

    // Debug logging
    console.log('Location Mode:', locationMode)
    console.log('Current Location:', currentLocation)
    console.log('Selected Location:', selectedLocation)

    // Check if location is set
    let hasLocation = false
    let locationMessage = ''

    if (locationMode === 'current') {
      hasLocation = !!currentLocation && currentLocation !== 'Location access denied'
      locationMessage = 'Please detect your current location first.'
    } else if (locationMode === 'manual') {
      hasLocation = !!(selectedLocation.country && selectedLocation.state && selectedLocation.city)
      if (!selectedLocation.country) {
        locationMessage = 'Please select a Country first.'
      } else if (!selectedLocation.state) {
        locationMessage = 'Please select a State after selecting Country.'
      } else if (!selectedLocation.city) {
        locationMessage = 'Please select a City after selecting State.'
      } else {
        locationMessage = 'Please select Country, State, and City for manual location.'
      }
    }
    
    if (!hasLocation) {
      alert(locationMessage)
      return
    }

    // Enhanced doctor data with disease-specific specialties and hospital information
    const diseaseSpecialtyMap: { [key: string]: string[] } = {
      'heart': ['Cardiology', 'Cardiothoracic Surgery'],
      'cardiac': ['Cardiology', 'Cardiothoracic Surgery'],
      'brain': ['Neurology', 'Neurosurgery'],
      'neurological': ['Neurology', 'Neurosurgery'],
      'skin': ['Dermatology'],
      'dermatology': ['Dermatology'],
      'cancer': ['Oncology', 'Radiation Oncology'],
      'oncology': ['Oncology', 'Radiation Oncology'],
      'diabetes': ['Endocrinology', 'Internal Medicine'],
      'diabetic': ['Endocrinology', 'Internal Medicine'],
      'eye': ['Ophthalmology'],
      'vision': ['Ophthalmology'],
      'bone': ['Orthopedics', 'Rheumatology'],
      'joint': ['Orthopedics', 'Rheumatology'],
      'mental': ['Psychiatry', 'Psychology'],
      'depression': ['Psychiatry', 'Psychology'],
      'anxiety': ['Psychiatry', 'Psychology'],
      'child': ['Pediatrics'],
      'pediatric': ['Pediatrics'],
      'pregnancy': ['Obstetrics', 'Gynecology'],
      'women': ['Obstetrics', 'Gynecology'],
      'ear': ['ENT', 'Otolaryngology'],
      'nose': ['ENT', 'Otolaryngology'],
      'throat': ['ENT', 'Otolaryngology'],
      'lung': ['Pulmonology', 'Respiratory Medicine'],
      'breathing': ['Pulmonology', 'Respiratory Medicine'],
      'kidney': ['Nephrology', 'Urology'],
      'liver': ['Hepatology', 'Gastroenterology'],
      'stomach': ['Gastroenterology'],
      'digestive': ['Gastroenterology']
    }

    // Find matching specialties based on disease input
    const diseaseLower = disease.toLowerCase()
    let matchingSpecialties: string[] = []
    
    for (const [keyword, specialties] of Object.entries(diseaseSpecialtyMap)) {
      if (diseaseLower.includes(keyword)) {
        matchingSpecialties = [...matchingSpecialties, ...specialties]
      }
    }

    // If no specific match found, use general specialties
    if (matchingSpecialties.length === 0) {
      matchingSpecialties = ['Internal Medicine', 'General Practice', 'Family Medicine']
    }

    // Remove duplicates
    matchingSpecialties = [...new Set(matchingSpecialties)]

    // Enhanced mock doctor data with hospital information
    const mockDoctors = [
      {
        id: 1,
        name: 'Dr. Sarah Johnson',
        specialty: matchingSpecialties[0] || 'Internal Medicine',
        hospital: 'City General Hospital',
        hospitalAddress: '123 Medical Center Dr, Downtown',
        address: '123 Medical Center Dr, Downtown',
        phone: '+1 (555) 123-4567',
        email: 'sarah.johnson@citygeneral.com',
        rating: 4.8,
        distance: '2.3 miles',
        experience: '15 years',
        consultationFee: '$150',
        availability: 'Mon-Fri 9AM-5PM',
        languages: ['English', 'Spanish']
      },
      {
        id: 2,
        name: 'Dr. Michael Chen',
        specialty: matchingSpecialties[1] || 'Neurology',
        hospital: 'Metro Health Center',
        hospitalAddress: '456 Health Plaza, Midtown',
        address: '456 Health Plaza, Midtown',
        phone: '+1 (555) 234-5678',
        email: 'michael.chen@metrohealth.com',
        rating: 4.6,
        distance: '3.1 miles',
        experience: '12 years',
        consultationFee: '$180',
        availability: 'Mon-Thu 8AM-4PM',
        languages: ['English', 'Mandarin']
      },
      {
        id: 3,
        name: 'Dr. Emily Rodriguez',
        specialty: matchingSpecialties[2] || 'Dermatology',
        hospital: 'Wellness Medical Center',
        hospitalAddress: '789 Wellness Ave, Uptown',
        address: '789 Wellness Ave, Uptown',
        phone: '+1 (555) 345-6789',
        email: 'emily.rodriguez@wellness.com',
        rating: 4.9,
        distance: '1.8 miles',
        experience: '8 years',
        consultationFee: '$120',
        availability: 'Tue-Sat 10AM-6PM',
        languages: ['English', 'Spanish', 'Portuguese']
      },
      {
        id: 4,
        name: 'Dr. James Wilson',
        specialty: matchingSpecialties[0] || 'Cardiology',
        hospital: 'Heart Care Institute',
        hospitalAddress: '321 Cardiac Blvd, Medical District',
        address: '321 Cardiac Blvd, Medical District',
        phone: '+1 (555) 456-7890',
        email: 'james.wilson@heartcare.com',
        rating: 4.7,
        distance: '4.2 miles',
        experience: '20 years',
        consultationFee: '$200',
        availability: 'Mon-Wed-Fri 7AM-3PM',
        languages: ['English']
      },
      {
        id: 5,
        name: 'Dr. Lisa Park',
        specialty: matchingSpecialties[1] || 'Oncology',
        hospital: 'Cancer Treatment Center',
        hospitalAddress: '654 Oncology Way, Research Park',
        address: '654 Oncology Way, Research Park',
        phone: '+1 (555) 567-8901',
        email: 'lisa.park@cancertreatment.com',
        rating: 4.9,
        distance: '5.1 miles',
        experience: '18 years',
        consultationFee: '$250',
        availability: 'Mon-Fri 8AM-5PM',
        languages: ['English', 'Korean']
      }
    ]

    // Filter doctors based on matching specialties
    const filteredDoctors = mockDoctors.filter(doctor => 
      matchingSpecialties.includes(doctor.specialty)
    )

    setDoctors(filteredDoctors.length > 0 ? filteredDoctors : mockDoctors.slice(0, 3))

    // Add notification about search results
    if ((window as any).addNotification) {
      (window as any).addNotification({
        type: 'appointment',
        title: 'Doctors Found!',
        message: `Found ${filteredDoctors.length > 0 ? filteredDoctors.length : 3} doctors for "${disease}". Click "Book Appointment" to schedule.`,
        read: false
      })
    } else {
      console.log('addNotification function not available')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Healthcare Dashboard - Decision Support</title>
        <meta name="description" content="Healthcare decision support dashboard" />
      </Head>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Stethoscope className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Healthcare Decision Support</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <NotificationService />
              <div className="relative">
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
                >
                  <User className="h-5 w-5" />
                  <span>{user.name}</span>
                </button>
                
                {showProfile && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                    <div className="px-4 py-2 text-sm text-gray-700 border-b">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-gray-500">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowProfile(false)
                        router.push('/profile-settings')
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="h-4 w-4 mr-2" />
                      Profile Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Location Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-600" />
            Location Services
          </h2>
          
          {/* Location Mode Selection */}
          <div className="mb-6">
            <div className="flex space-x-4">
              <button
                onClick={() => {
                  setLocationMode('current')
                  setCurrentLocation('')
                  setSelectedLocation({ country: '', state: '', city: '' })
                }}
                className={`px-4 py-2 rounded-md font-medium transition duration-200 ${
                  locationMode === 'current'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Use Current Location
              </button>
              
              <button
                onClick={() => {
                  setLocationMode('manual')
                  setCurrentLocation('')
                  setSelectedLocation({ country: '', state: '', city: '' })
                }}
                className={`px-4 py-2 rounded-md font-medium transition duration-200 ${
                  locationMode === 'manual'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Choose Location Manually
              </button>
            </div>
          </div>
          
          {/* Current Location Mode */}
          {locationMode === 'current' && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <MapPin className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Current Location</span>
              </div>
              <p className="text-sm text-green-700">
                {currentLocation || 'Click "Use Current Location" to detect your location automatically'}
              </p>
              {!currentLocation && (
                <button
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (position) => {
                          setCurrentLocation('Current Location Detected')
                          if ((window as any).addNotification) {
                            (window as any).addNotification({
                              type: 'appointment',
                              title: 'Location Detected!',
                              message: 'Your current location has been detected. You can now search for nearby doctors.',
                              read: false
                            })
                          }
                        },
                        (error) => {
                          setCurrentLocation('Location access denied')
                        }
                      )
                    }
                  }}
                  className="mt-2 px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                >
                  Detect Location
                </button>
              )}
            </div>
          )}
          
          {/* Manual Location Mode */}
          {locationMode === 'manual' && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-3">
                <MapPin className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-800">Manual Location Selection</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={selectedLocation.country}
                  onChange={(e) => setSelectedLocation({
                    country: e.target.value, 
                    state: '', 
                    city: ''
                  })}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Country</option>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="IN">India</option>
                  <option value="AU">Australia</option>
                </select>
                
                <select
                  value={selectedLocation.state}
                  onChange={(e) => setSelectedLocation({
                    ...selectedLocation, 
                    state: e.target.value,
                    city: ''
                  })}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!selectedLocation.country}
                >
                  <option value="">Select State</option>
                  {selectedLocation.country === 'US' && (
                    <>
                      <option value="CA">California</option>
                      <option value="NY">New York</option>
                      <option value="TX">Texas</option>
                      <option value="FL">Florida</option>
                      <option value="IL">Illinois</option>
                      <option value="WA">Washington</option>
                    </>
                  )}
                  {selectedLocation.country === 'IN' && (
                    <>
                      <option value="MH">Maharashtra</option>
                      <option value="DL">Delhi</option>
                      <option value="KA">Karnataka</option>
                      <option value="TN">Tamil Nadu</option>
                      <option value="GJ">Gujarat</option>
                      <option value="UP">Uttar Pradesh</option>
                    </>
                  )}
                  {selectedLocation.country === 'CA' && (
                    <>
                      <option value="ON">Ontario</option>
                      <option value="BC">British Columbia</option>
                      <option value="AB">Alberta</option>
                      <option value="QC">Quebec</option>
                    </>
                  )}
                  {selectedLocation.country === 'UK' && (
                    <>
                      <option value="ENG">England</option>
                      <option value="SCT">Scotland</option>
                      <option value="WLS">Wales</option>
                      <option value="NIR">Northern Ireland</option>
                    </>
                  )}
                  {selectedLocation.country === 'AU' && (
                    <>
                      <option value="NSW">New South Wales</option>
                      <option value="VIC">Victoria</option>
                      <option value="QLD">Queensland</option>
                      <option value="WA">Western Australia</option>
                    </>
                  )}
                </select>
                
                <select
                  value={selectedLocation.city}
                  onChange={(e) => setSelectedLocation({...selectedLocation, city: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!selectedLocation.state}
                >
                  <option value="">Select City</option>
                  
                  {/* US Cities */}
                  {selectedLocation.state === 'CA' && (
                    <>
                      <option value="LA">Los Angeles</option>
                      <option value="SF">San Francisco</option>
                      <option value="SD">San Diego</option>
                      <option value="SJ">San Jose</option>
                      <option value="OAK">Oakland</option>
                    </>
                  )}
                  {selectedLocation.state === 'NY' && (
                    <>
                      <option value="NYC">New York City</option>
                      <option value="ALB">Albany</option>
                      <option value="BUF">Buffalo</option>
                      <option value="ROC">Rochester</option>
                      <option value="SYR">Syracuse</option>
                    </>
                  )}
                  {selectedLocation.state === 'TX' && (
                    <>
                      <option value="HOU">Houston</option>
                      <option value="DAL">Dallas</option>
                      <option value="AUS">Austin</option>
                      <option value="SA">San Antonio</option>
                    </>
                  )}
                  {selectedLocation.state === 'FL' && (
                    <>
                      <option value="MIA">Miami</option>
                      <option value="ORL">Orlando</option>
                      <option value="TAM">Tampa</option>
                      <option value="JAX">Jacksonville</option>
                    </>
                  )}
                  {selectedLocation.state === 'IL' && (
                    <>
                      <option value="CHI">Chicago</option>
                      <option value="ROC">Rockford</option>
                      <option value="PEK">Peoria</option>
                    </>
                  )}
                  {selectedLocation.state === 'WA' && (
                    <>
                      <option value="SEA">Seattle</option>
                      <option value="SPO">Spokane</option>
                      <option value="TAC">Tacoma</option>
                    </>
                  )}
                  
                  {/* India Cities */}
                  {selectedLocation.state === 'MH' && (
                    <>
                      <option value="MUM">Mumbai</option>
                      <option value="PUN">Pune</option>
                      <option value="NAG">Nagpur</option>
                      <option value="NASH">Nashik</option>
                      <option value="AUR">Aurangabad</option>
                    </>
                  )}
                  {selectedLocation.state === 'DL' && (
                    <>
                      <option value="DEL">Delhi</option>
                      <option value="NEW">New Delhi</option>
                      <option value="GUR">Gurgaon</option>
                      <option value="NOI">Noida</option>
                    </>
                  )}
                  {selectedLocation.state === 'KA' && (
                    <>
                      <option value="BAN">Bangalore</option>
                      <option value="MYS">Mysore</option>
                      <option value="HUB">Hubli</option>
                      <option value="MAN">Mangalore</option>
                    </>
                  )}
                  {selectedLocation.state === 'TN' && (
                    <>
                      <option value="CHE">Chennai</option>
                      <option value="COI">Coimbatore</option>
                      <option value="MAD">Madurai</option>
                      <option value="TIR">Tiruchirapalli</option>
                    </>
                  )}
                  {selectedLocation.state === 'GJ' && (
                    <>
                      <option value="AHM">Ahmedabad</option>
                      <option value="SUR">Surat</option>
                      <option value="VAD">Vadodara</option>
                      <option value="RAJ">Rajkot</option>
                    </>
                  )}
                  {selectedLocation.state === 'UP' && (
                    <>
                      <option value="LUC">Lucknow</option>
                      <option value="KAN">Kanpur</option>
                      <option value="AGR">Agra</option>
                      <option value="VAR">Varanasi</option>
                    </>
                  )}
                  
                  {/* Canada Cities */}
                  {selectedLocation.state === 'ON' && (
                    <>
                      <option value="TOR">Toronto</option>
                      <option value="OTT">Ottawa</option>
                      <option value="HAM">Hamilton</option>
                      <option value="LON">London</option>
                    </>
                  )}
                  {selectedLocation.state === 'BC' && (
                    <>
                      <option value="VAN">Vancouver</option>
                      <option value="VIC">Victoria</option>
                      <option value="KEL">Kelowna</option>
                    </>
                  )}
                  {selectedLocation.state === 'AB' && (
                    <>
                      <option value="CAL">Calgary</option>
                      <option value="EDM">Edmonton</option>
                      <option value="RED">Red Deer</option>
                    </>
                  )}
                  {selectedLocation.state === 'QC' && (
                    <>
                      <option value="MON">Montreal</option>
                      <option value="QUE">Quebec City</option>
                      <option value="LAV">Laval</option>
                    </>
                  )}
                  
                  {/* UK Cities */}
                  {selectedLocation.state === 'ENG' && (
                    <>
                      <option value="LON">London</option>
                      <option value="BIR">Birmingham</option>
                      <option value="MAN">Manchester</option>
                      <option value="LIV">Liverpool</option>
                    </>
                  )}
                  {selectedLocation.state === 'SCT' && (
                    <>
                      <option value="EDI">Edinburgh</option>
                      <option value="GLA">Glasgow</option>
                      <option value="ABE">Aberdeen</option>
                    </>
                  )}
                  {selectedLocation.state === 'WLS' && (
                    <>
                      <option value="CAR">Cardiff</option>
                      <option value="SWA">Swansea</option>
                      <option value="NEW">Newport</option>
                    </>
                  )}
                  {selectedLocation.state === 'NIR' && (
                    <>
                      <option value="BEL">Belfast</option>
                      <option value="DER">Derry</option>
                      <option value="LIS">Lisburn</option>
                    </>
                  )}
                  
                  {/* Australia Cities */}
                  {selectedLocation.state === 'NSW' && (
                    <>
                      <option value="SYD">Sydney</option>
                      <option value="NEW">Newcastle</option>
                      <option value="WOL">Wollongong</option>
                    </>
                  )}
                  {selectedLocation.state === 'VIC' && (
                    <>
                      <option value="MEL">Melbourne</option>
                      <option value="GEE">Geelong</option>
                      <option value="BAL">Ballarat</option>
                    </>
                  )}
                  {selectedLocation.state === 'QLD' && (
                    <>
                      <option value="BRI">Brisbane</option>
                      <option value="GOL">Gold Coast</option>
                      <option value="CAI">Cairns</option>
                    </>
                  )}
                  {selectedLocation.state === 'WA' && (
                    <>
                      <option value="PER">Perth</option>
                      <option value="FRE">Fremantle</option>
                      <option value="MAN">Mandurah</option>
                    </>
                  )}
                </select>
              </div>
              {selectedLocation.country && selectedLocation.state && selectedLocation.city && (
                <div className="mt-3 p-3 bg-green-50 border border-green-300 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <p className="text-sm font-medium text-green-800">
                      Location Set: {selectedLocation.city}, {selectedLocation.state}, {selectedLocation.country}
                    </p>
                  </div>
                  <p className="text-xs text-green-600 mt-1">
                    ✅ Ready to search for doctors
                  </p>
                </div>
              )}
              
              {(!selectedLocation.country || !selectedLocation.state || !selectedLocation.city) && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-300 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <p className="text-sm font-medium text-yellow-800">
                      Please select Country, State, and City to search for doctors
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Disease Search Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Search className="h-5 w-5 mr-2 text-blue-600" />
            Disease Search
          </h2>
          
          <div className="flex space-x-4">
            <input
              type="text"
              value={disease}
              onChange={(e) => setDisease(e.target.value)}
              placeholder="Enter disease or condition..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={searchDoctors}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
            >
              Find Doctors
            </button>
          </div>
        </div>

        {/* Doctors Results */}
        {doctors.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Available Doctors ({doctors.length})
            </h2>
            
            <div className="space-y-4">
              {doctors.map((doctor: any) => (
                <div key={doctor.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{doctor.name}</h3>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                          {doctor.specialty}
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Hospital:</span> {doctor.hospital}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Address:</span> {doctor.address}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Phone:</span> {doctor.phone}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Email:</span> {doctor.email}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Experience:</span> {doctor.experience}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Consultation Fee:</span> {doctor.consultationFee}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Availability:</span> {doctor.availability}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium text-gray-800">Languages:</span> {doctor.languages.join(', ')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <span className="text-yellow-500">★</span>
                          <span className="text-sm text-gray-600 ml-1">{doctor.rating} rating</span>
                          <span className="text-sm text-gray-500 ml-4">{doctor.distance}</span>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => {
                              // Store selected doctor info for booking
                              localStorage.setItem('selectedDoctor', JSON.stringify(doctor))
                              window.location.href = '/appointment-booking'
                            }}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200 text-sm"
                          >
                            Book Appointment
                          </button>
                          <button 
                            onClick={() => {
                              // Show hospital contact info
                              alert(`Hospital Contact:\n${doctor.hospital}\nPhone: ${doctor.phone}\nEmail: ${doctor.email}\nAddress: ${doctor.address}`)
                            }}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 text-sm"
                          >
                            Contact Hospital
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Test Notification Button */}
        <div className="mb-8 text-center space-x-4">
          <button
            onClick={() => {
              if ((window as any).addNotification) {
                (window as any).addNotification({
                  type: 'appointment',
                  title: 'Test Notification',
                  message: 'This is a test notification to verify the system is working!',
                  read: false
                })
                alert('Test notification added! Check the bell icon.')
              } else {
                alert('Notification system not loaded yet. Please refresh the page.')
              }
            }}
            className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition duration-200"
          >
            Test Notifications
          </button>
          
          <button
            onClick={() => window.location.href = '/debug-notifications'}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-200"
          >
            Debug Notifications
          </button>
          
          <button
            onClick={() => {
              console.log('=== LOCATION DEBUG ===')
              console.log('Location Mode:', locationMode)
              console.log('Current Location:', currentLocation)
              console.log('Selected Location:', selectedLocation)
              console.log('Has Location:', (locationMode === 'current' && currentLocation) || 
                       (locationMode === 'manual' && selectedLocation.country && selectedLocation.state && selectedLocation.city))
              alert(`Location Mode: ${locationMode}\nCurrent: ${currentLocation}\nManual: ${JSON.stringify(selectedLocation)}`)
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition duration-200"
          >
            Debug Location
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">My Bookings</h3>
            <p className="text-gray-600 mb-4">View and manage your appointments</p>
            <button 
              onClick={() => window.location.href = '/bookings'}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
            >
              View Bookings
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <Bell className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Notifications</h3>
            <p className="text-gray-600 mb-4">Check your appointment reminders</p>
            <button 
              onClick={() => {
                // Trigger notification dropdown
                const notificationButton = document.querySelector('[data-notification-button]') as HTMLElement
                if (notificationButton) {
                  notificationButton.click()
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
            >
              View Notifications
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <User className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Profile Settings</h3>
            <p className="text-gray-600 mb-4">Update your name, email, and password</p>
            <button 
              onClick={() => router.push('/profile-settings')}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition duration-200"
            >
              Manage Profile
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
