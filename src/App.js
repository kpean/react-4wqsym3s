import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Mail, Check, X } from 'lucide-react';

export default function NailArtBooking() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookings, setBookings] = useState({});
  const [bookingDetails, setBookingDetails] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: 'manicure-express'
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  // Load bookings from storage
  useEffect(() => {
    loadBookings();
    loadBookingDetails();
  }, []);

  const loadBookings = async () => {
    try {
      const result = await window.storage.get('nail-bookings');
      if (result && result.value) {
        setBookings(JSON.parse(result.value));
      }
    } catch (error) {
      console.log('No existing bookings');
    }
  };

  const loadBookingDetails = async () => {
    try {
      const result = await window.storage.get('nail-booking-details');
      if (result && result.value) {
        setBookingDetails(JSON.parse(result.value));
      }
    } catch (error) {
      console.log('No existing booking details');
    }
  };

  const saveBookings = async (newBookings) => {
    try {
      await window.storage.set('nail-bookings', JSON.stringify(newBookings));
      setBookings(newBookings);
    } catch (error) {
      console.error('Error saving booking:', error);
      alert('Maaf, terjadi kesalahan saat menyimpan booking');
    }
  };

  const saveBookingDetails = async (newDetails) => {
    try {
      await window.storage.set('nail-booking-details', JSON.stringify(newDetails));
      setBookingDetails(newDetails);
    } catch (error) {
      console.error('Error saving booking details:', error);
    }
  };

  // Available time slots
  const timeSlots = [
    '10:00', '11:00', '12:00', '13:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  // Services
  const services = [
    { id: 'manicure-express', name: 'Manicure Express' },
    { id: 'spa-pedicure', name: 'Spa Pedicure' },
    { id: 'gel-manicure', name: 'Gel Manicure' },
    { id: 'nail-art', name: 'Nail Art' },
    { id: 'soft-nail-tip', name: 'Soft Nail Tip (Gel Ex)' },
    { id: 'nail-tip', name: 'Nail Tip' },
    { id: 'eyelash', name: 'Eyelash' },
    { id: 'lashlift', name: 'Lashlift' },
    { id: 'browbomber', name: 'Browbomber' }
  ];

  // Get next 14 days
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const isTimeBooked = (date, time) => {
    return bookings[date]?.includes(time);
  };

  const handleTimeSelect = (time) => {
    if (!isTimeBooked(selectedDate, time)) {
      setSelectedTime(time);
      setShowForm(true);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      alert('Nama dan nomor WhatsApp wajib diisi!');
      return;
    }
    
    const newBookings = { ...bookings };
    if (!newBookings[selectedDate]) {
      newBookings[selectedDate] = [];
    }
    newBookings[selectedDate].push(selectedTime);

    // Save booking details
    const bookingKey = `${selectedDate}-${selectedTime}`;
    const newDetails = { ...bookingDetails };
    newDetails[bookingKey] = {
      ...formData,
      date: selectedDate,
      time: selectedTime,
      bookedAt: new Date().toISOString()
    };

    await saveBookings(newBookings);
    await saveBookingDetails(newDetails);
    
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setShowForm(false);
      setSelectedTime('');
      setFormData({ name: '', phone: '', email: '', service: 'manicure-express' });
    }, 3000);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Oct', 'Nov', 'Des'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
  };

  const handleDeleteBooking = async (date, time) => {
    if (!confirm('Hapus booking ini?')) return;

    const newBookings = { ...bookings };
    if (newBookings[date]) {
      newBookings[date] = newBookings[date].filter(t => t !== time);
      if (newBookings[date].length === 0) {
        delete newBookings[date];
      }
    }

    const bookingKey = `${date}-${time}`;
    const newDetails = { ...bookingDetails };
    delete newDetails[bookingKey];

    await saveBookings(newBookings);
    await saveBookingDetails(newDetails);
  };

  const getAllBookingsList = () => {
    const list = [];
    Object.keys(bookingDetails).forEach(key => {
      list.push(bookingDetails[key]);
    });
    return list.sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-stone-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-light tracking-wide text-stone-800 mb-3">Putsbeauty</h1>
          <div className="w-24 h-0.5 bg-amber-700 mx-auto mb-4"></div>
          <p className="text-stone-600 text-lg font-light">Book Your Beauty Appointment</p>
          
          {/* Admin Toggle Button */}
          <button
            onClick={() => setShowAdmin(!showAdmin)}
            className="mt-6 px-6 py-2 border border-amber-700 text-amber-700 rounded-lg hover:bg-amber-700 hover:text-white transition-all text-sm font-light tracking-wide"
          >
            {showAdmin ? 'Customer View' : 'Admin View'}
          </button>
        </div>

        {showAdmin ? (
          /* Admin Dashboard */
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8">
            <h2 className="text-2xl font-light text-gray-800 tracking-wide mb-6">Booking Dashboard</h2>
            
            {getAllBookingsList().length === 0 ? (
              <p className="text-center text-gray-500 py-12">Belum ada booking</p>
            ) : (
              <div className="space-y-4">
                {getAllBookingsList().map((booking, index) => (
                  <div key={index} className="border border-stone-200 rounded-lg p-5 hover:border-amber-400 transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-sm font-medium text-amber-700 bg-amber-50 px-3 py-1 rounded">
                            {formatDate(booking.date)} - {booking.time}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-700">
                          <p><span className="font-medium">Name:</span> {booking.name}</p>
                          <p><span className="font-medium">WhatsApp:</span> {booking.phone}</p>
                          {booking.email && <p><span className="font-medium">Email:</span> {booking.email}</p>}
                          <p><span className="font-medium">Service:</span> {services.find(s => s.id === booking.service)?.name}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteBooking(booking.date, booking.time)}
                        className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Hapus booking"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Customer Booking View */
          <>
        {/* Success Message */}
        {showSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8 flex items-center gap-4">
            <Check className="text-green-600 flex-shrink-0" size={28} />
            <div>
              <p className="font-medium text-green-800 text-lg">Booking Confirmed</p>
              <p className="text-green-700 text-sm mt-1">We will contact you via WhatsApp shortly</p>
            </div>
          </div>
        )}

        {/* Date Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="text-amber-700" size={22} />
            <h2 className="text-xl font-light text-gray-800 tracking-wide">Select Date</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {getAvailableDates().map(date => (
              <button
                key={date}
                onClick={() => {
                  setSelectedDate(date);
                  setSelectedTime('');
                  setShowForm(false);
                }}
                className={`p-4 rounded-lg border transition-all ${
                  selectedDate === date
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-stone-200 hover:border-amber-400 text-gray-700 hover:bg-stone-50'
                }`}
              >
                <div className="text-sm font-light">{formatDate(date)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        {selectedDate && (
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <Clock className="text-amber-700" size={22} />
              <h2 className="text-xl font-light text-gray-800 tracking-wide">Select Time</h2>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {timeSlots.map(time => {
                const isBooked = isTimeBooked(selectedDate, time);
                return (
                  <button
                    key={time}
                    onClick={() => handleTimeSelect(time)}
                    disabled={isBooked}
                    className={`p-4 rounded-lg border transition-all font-light ${
                      isBooked
                        ? 'border-stone-200 bg-stone-50 text-gray-400 cursor-not-allowed'
                        : selectedTime === time
                        ? 'border-amber-700 bg-amber-700 text-white'
                        : 'border-stone-200 hover:border-amber-400 text-gray-700 hover:bg-stone-50'
                    }`}
                  >
                    {time}
                    {isBooked && <X size={16} className="inline ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Booking Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8">
            <h2 className="text-xl font-light text-gray-800 tracking-wide mb-6">Booking Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User size={16} className="inline mr-1" />
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-amber-600 focus:outline-none"
                  placeholder="Masukkan nama kamu"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Phone size={16} className="inline mr-1" />
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Mail size={16} className="inline mr-1" />
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="email@contoh.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pilih Service
                </label>
                <select
                  value={formData.service}
                  onChange={(e) => setFormData({...formData, service: e.target.value})}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  {services.map(service => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-5 rounded-lg mt-6">
                <p className="text-sm text-gray-700 font-light leading-relaxed">
                  <span className="font-medium">Booking Summary</span><br />
                  {formatDate(selectedDate)}<br />
                  {selectedTime}<br />
                  {services.find(s => s.id === formData.service)?.name}
                </p>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setSelectedTime('');
                  }}
                  className="flex-1 py-3 px-4 border border-stone-300 rounded-lg font-light text-gray-700 hover:bg-stone-50 transition-all tracking-wide"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-3 px-4 bg-amber-700 text-white rounded-lg font-light hover:bg-amber-800 transition-all tracking-wide"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Info */}
        <div className="mt-12 text-center text-sm text-stone-500 font-light tracking-wide">
          <p>After booking, we will contact you via WhatsApp for confirmation</p>
          <p className="mt-2">Operating Hours: Monday - Sunday, 10:00 AM - 6:00 PM</p>
        </div>
        </>
        )}
      </div>
    </div>
  );
}