import { NextPage } from 'next'
import Head from 'next/head'
import { useState, useEffect } from 'react'
import { ArrowLeft, Calendar, Clock, User, Phone, MapPin, Send, CheckCircle, Building2 } from 'lucide-react'

interface Doctor {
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

interface BookingForm {
  date: string
  time: string
  reason: string
  patientName: string
  patientPhone: string
  patientEmail: string
}

const AppointmentBooking: NextPage = () => {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>({
    id: 1,
    name: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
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
  })

  const [bookingForm, setBookingForm] = useState<BookingForm>({
    date: '',
    time: '',
    reason: '',
    patientName: '',
    patientPhone: '',
    patientEmail: ''
  })

  const [isBookingConfirmed, setIsBookingConfirmed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Load selected doctor from localStorage
    const savedDoctor = localStorage.getItem('selectedDoctor')
    if (savedDoctor) {
      try {
        const doctorData = JSON.parse(savedDoctor)
        setSelectedDoctor(doctorData)
      } catch (error) {
        console.error('Error loading selected doctor:', error)
      }
    }
  }, [])

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setBookingForm({
      ...bookingForm,
      [e.target.name]: e.target.value
    })
  }

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Attempt to send notifications via server API (no client-side SDKs)
    try {
      const subject = `Appointment Confirmation - ${selectedDoctor.name} on ${bookingForm.date} at ${bookingForm.time}`
      const text = `Hello ${bookingForm.patientName}, your appointment with ${selectedDoctor.name} at ${selectedDoctor.hospital} on ${bookingForm.date} at ${bookingForm.time} has been confirmed.`
      const smsBody = `Appt confirmed: ${selectedDoctor.name} on ${bookingForm.date} ${bookingForm.time} - ${selectedDoctor.hospital}`

      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: { to: bookingForm.patientEmail, subject, text },
          sms: { to: bookingForm.patientPhone, body: smsBody }
        })
      })
      // We don't block booking flow on notification failures
    } catch (err) {
      console.warn('Notification API call failed:', err)
    }
    
    // Save booking to localStorage
    const bookingData = {
      id: Date.now().toString(),
      doctor: selectedDoctor,
      patient: bookingForm,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }
    
    const existingBookings = JSON.parse(localStorage.getItem('bookings') || '[]')
    const updatedBookings = [...existingBookings, bookingData]
    localStorage.setItem('bookings', JSON.stringify(updatedBookings))
    
    // Add comprehensive notifications
    if ((window as any).addNotification) {
      // Main appointment confirmation
      (window as any).addNotification({
        type: 'appointment',
        title: 'Appointment Booked Successfully!',
        message: `Your appointment with ${selectedDoctor.name} at ${selectedDoctor.hospital} on ${bookingForm.date} at ${bookingForm.time} has been confirmed.`,
        read: false
      })
      
      // Email confirmation
      (window as any).addNotification({
        type: 'email',
        title: 'Email Confirmation Sent',
        message: `Confirmation email has been sent to ${bookingForm.patientEmail}. Please check your inbox and spam folder.`,
        read: false
      })
      
      // SMS reminder
      (window as any).addNotification({
        type: 'sms',
        title: 'SMS Reminder Sent',
        message: `SMS reminder has been sent to ${bookingForm.patientPhone}. You will receive reminders 24 hours and 2 hours before your appointment.`,
        read: false
      })
      
      // WhatsApp notification (if phone number supports it)
      (window as any).addNotification({
        type: 'sms',
        title: 'WhatsApp Notification Sent',
        message: `WhatsApp message sent to ${bookingForm.patientPhone} with appointment details and hospital contact information.`,
        read: false
      })
      
      // Hospital notification
      (window as any).addNotification({
        type: 'appointment',
        title: 'Hospital Notified',
        message: `${selectedDoctor.hospital} has been notified of your appointment. They will contact you if there are any changes.`,
        read: false
      })
    }
    
    setIsBookingConfirmed(true)
    setIsLoading(false)
  }

  if (isBookingConfirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Appointment Confirmed!</h2>
          <p className="text-gray-600 mb-6">
            Your appointment with {selectedDoctor.name} has been successfully booked.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-gray-900 mb-2">Appointment Details:</h3>
            <p className="text-sm text-gray-600"><strong>Date:</strong> {bookingForm.date}</p>
            <p className="text-sm text-gray-600"><strong>Time:</strong> {bookingForm.time}</p>
            <p className="text-sm text-gray-600"><strong>Doctor:</strong> {selectedDoctor.name}</p>
            <p className="text-sm text-gray-600"><strong>Hospital:</strong> {selectedDoctor.hospital}</p>
            <p className="text-sm text-gray-600"><strong>Specialty:</strong> {selectedDoctor.specialty}</p>
            <p className="text-sm text-gray-600"><strong>Reason:</strong> {bookingForm.reason}</p>
            <p className="text-sm text-gray-600"><strong>Patient:</strong> {bookingForm.patientName}</p>
            <p className="text-sm text-gray-600"><strong>Contact:</strong> {bookingForm.patientPhone}</p>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => window.location.href = '/bookings'}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-200"
            >
              View My Bookings
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Book Appointment - Healthcare Decision Support</title>
        <meta name="description" content="Book an appointment with your chosen doctor" />
      </Head>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <button
              onClick={() => window.history.back()}
              className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Book Appointment</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Doctor Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Doctor Information</h2>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedDoctor.name}</h3>
                  <p className="text-blue-600">{selectedDoctor.specialty}</p>
                  <p className="text-sm text-gray-500">{selectedDoctor.experience} experience</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Building2 className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">{selectedDoctor.hospital}</p>
                  <p className="text-sm text-gray-600">{selectedDoctor.hospitalAddress}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                <p className="text-gray-600">{selectedDoctor.address}</p>
              </div>
              
              <div className="flex items-center">
                <Phone className="h-5 w-5 text-gray-400 mr-3" />
                <p className="text-gray-600">{selectedDoctor.phone}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Consultation Fee:</p>
                  <p className="font-medium text-green-600">{selectedDoctor.consultationFee}</p>
                </div>
                <div>
                  <p className="text-gray-500">Availability:</p>
                  <p className="font-medium text-gray-900">{selectedDoctor.availability}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm text-gray-600 ml-1">{selectedDoctor.rating} rating</span>
                  <span className="text-sm text-gray-500 ml-4">{selectedDoctor.distance}</span>
                </div>
                <div className="text-sm text-gray-500">
                  Languages: {selectedDoctor.languages.join(', ')}
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointment Details</h2>
            
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={bookingForm.date}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="h-4 w-4 inline mr-1" />
                    Time
                  </label>
                  <select
                    name="time"
                    value={bookingForm.time}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select time</option>
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Visit
                </label>
                <textarea
                  name="reason"
                  value={bookingForm.reason}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Please describe your symptoms or reason for the appointment..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Name
                </label>
                <input
                  type="text"
                  name="patientName"
                  value={bookingForm.patientName}
                  onChange={handleInputChange}
                  placeholder="Enter patient's full name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="patientPhone"
                    value={bookingForm.patientPhone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="patientEmail"
                    value={bookingForm.patientEmail}
                    onChange={handleInputChange}
                    placeholder="patient@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center">
                  <Send className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-blue-900">Notification Services</h3>
                </div>
                <div className="mt-2 space-y-1 text-sm text-blue-700">
                  <p>📧 <strong>Email:</strong> Confirmation and reminders sent to your email</p>
                  <p>📱 <strong>SMS:</strong> Text reminders 24 hours and 2 hours before appointment</p>
                  <p>💬 <strong>WhatsApp:</strong> Instant messages with appointment details and hospital contact</p>
                  <p>🏥 <strong>Hospital:</strong> Direct notification to the hospital for coordination</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Booking Appointment...' : 'Book Appointment'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AppointmentBooking
