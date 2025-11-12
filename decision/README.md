# Healthcare Decision Support System

An AI-powered healthcare decision support system built with Next.js, React, and TypeScript.

## Features

- **User Authentication**: Secure login and registration system
- **Location Services**: Automatic location detection and manual location selection
- **Disease Search**: Search for diseases and conditions based on location
- **AI Doctor Matching**: Find nearby doctors with contact details and ratings
- **Appointment Booking**: Easy appointment scheduling with selected doctors
- **Notifications**: Email and SMS notifications for appointments
- **Booking Management**: View, reschedule, and cancel appointments

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

### Notifications (Email/SMS)

Notifications are currently disabled for a clean, keyless demo. You can add your preferred providers later.

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── pages/
│   ├── index.tsx              # Landing page with authentication
│   ├── dashboard.tsx          # Main dashboard with location and disease search
│   ├── appointment-booking.tsx # Appointment booking form
│   ├── bookings.tsx           # View and manage bookings
│   └── _app.tsx               # App wrapper
├── styles/
│   └── globals.css            # Global styles
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

## Features Overview

### 1. Authentication System
- Clean login/register interface
- Form validation
- User session management

### 2. Location Services
- Automatic geolocation detection
- Manual location selection (Country, State, City)
- Location-based doctor search

### 3. Disease Search
- Search for diseases and conditions
- Location-based filtering
- AI-powered doctor recommendations

### 4. Doctor Finder
- Find doctors based on specialty and location
- Display doctor information (name, specialty, address, phone, rating)
- Distance calculation

### 5. Appointment Booking
- Select date and time slots
- Fill patient information
- Reason for visit
- Automatic notifications

### 6. Notification System
- Email confirmations
- SMS reminders
- Appointment status updates

### 7. Booking Management
- View all appointments
- Reschedule appointments
- Cancel appointments
- Status tracking (confirmed, pending, cancelled)

## API Integration

The system is designed to integrate with:
- Healthcare provider APIs
- Geolocation services
- Email/SMS notification services
- Payment processing (for future implementation)

## Future Enhancements

- Payment integration
- Video consultation booking
- Medical record integration
- Prescription management
- Health analytics dashboard
- Multi-language support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.




