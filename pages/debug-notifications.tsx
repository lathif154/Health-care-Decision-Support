import { NextPage } from 'next'
import Head from 'next/head'
import { useState, useEffect } from 'react'
import { Bell, CheckCircle, X } from 'lucide-react'

const DebugNotifications: NextPage = () => {
  const [notifications, setNotifications] = useState<any[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasGlobalAddNotification, setHasGlobalAddNotification] = useState(false)

  useEffect(() => {
    // Check if notifications are in localStorage
    const savedNotifications = localStorage.getItem('notifications')
    if (savedNotifications) {
      try {
        const parsed = JSON.parse(savedNotifications)
        setNotifications(parsed)
      } catch (error) {
        console.error('Error parsing notifications:', error)
      }
    }
    setIsLoaded(true)
    // Detect global function on client only
    if (typeof window !== 'undefined') {
      setHasGlobalAddNotification(!!(window as any).addNotification)
    }
  }, [])

  const addTestNotification = () => {
    const newNotification = {
      id: Date.now().toString(),
      type: 'appointment',
      title: 'Debug Test Notification',
      message: 'This notification was added via debug page',
      timestamp: new Date().toISOString(),
      read: false
    }
    
    const updatedNotifications = [newNotification, ...notifications]
    setNotifications(updatedNotifications)
    localStorage.setItem('notifications', JSON.stringify(updatedNotifications))
    
    // Also try to add via global function
    if ((window as any).addNotification) {
      (window as any).addNotification({
        type: 'appointment',
        title: 'Global Function Test',
        message: 'This notification was added via global function',
        read: false
      })
    }
  }

  const clearAllNotifications = () => {
    setNotifications([])
    localStorage.removeItem('notifications')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <Head>
        <title>Debug Notifications - Healthcare Decision Support</title>
      </Head>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Debug Notifications</h1>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Notification Controls</h2>
            
            <div className="space-y-4">
              <button
                onClick={addTestNotification}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Add Test Notification
              </button>
              
              <button
                onClick={clearAllNotifications}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Clear All Notifications
              </button>
              
              <div className="p-4 bg-gray-100 rounded-md">
                <h3 className="font-semibold mb-2">Debug Info:</h3>
                <p className="text-sm">Global function available: {hasGlobalAddNotification ? 'Yes' : 'No'}</p>
                <p className="text-sm">Notifications in localStorage: {notifications.length}</p>
                <p className="text-sm">Page loaded: {isLoaded ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Current Notifications</h2>
            
            {notifications.length === 0 ? (
              <p className="text-gray-500">No notifications found</p>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className="p-3 border border-gray-200 rounded-md">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        notification.read ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {notification.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(notification.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <a
            href="/dashboard"
            className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}

export default DebugNotifications






