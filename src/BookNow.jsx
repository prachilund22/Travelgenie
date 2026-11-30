import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from 'libphonenumber-js/min';
import mobileNumberExamples from 'libphonenumber-js/examples.mobile';
import icons from 'payments-icons-library';
import { getPackageBySlug } from './packageData';
import { useTrips } from './tripsStorage';

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const callingCodeOptions = getCountries()
  .map((country) => ({
    country,
    name: countryNames.of(country) || country,
    code: `+${getCountryCallingCode(country)}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
const celebrationColors = ['#0ea5e9', '#2563eb', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6'];
const confettiPieces = Array.from({ length: 42 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  color: celebrationColors[index % celebrationColors.length],
  delay: (index % 9) * 0.045,
  duration: 1.8 + (index % 6) * 0.18,
  drift: ((index * 29) % 180) - 90,
  rotation: ((index * 73) % 600) - 300,
  width: 6 + (index % 4) * 2,
  height: 8 + (index % 5) * 2,
}));

const playBookingSuccessSound = () => {
  if (typeof window === 'undefined' || !window.AudioContext) return;

  const audioContext = new window.AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startTime = audioContext.currentTime;

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(587.33, startTime);
  oscillator.frequency.setValueAtTime(739.99, startTime + 0.16);
  oscillator.frequency.setValueAtTime(880, startTime + 0.32);
  oscillator.frequency.setValueAtTime(1174.66, startTime + 0.5);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.16, startTime + 0.025);
  gain.gain.setValueAtTime(0.16, startTime + 0.52);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.8);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.onended = () => audioContext.close();
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.82);
};

const getPhoneLengthMessage = (country) => {
  const countryName = countryNames.of(country) || country;
  const exampleNumber = getExampleNumber(country, mobileNumberExamples);
  const exampleLength = exampleNumber?.nationalNumber.length;
  const lengthHint = exampleLength
    ? ` Mobile numbers there are usually ${exampleLength} digits.`
    : '';
  return `Enter a valid mobile number for ${countryName}.${lengthHint}`;
};

export default function BookNow() {
  const { slug } = useParams();
  const pkg = getPackageBySlug(slug);
  const navigate = useNavigate();
  const { addTrip } = useTrips();

  const [currentStep, setCurrentStep] = useState(1);

  const [travelers, setTravelers] = useState([
    { id: 1, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
    { id: 2, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
    { id: 3, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
    { id: 4, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
    { id: 5, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
    { id: 6, fullName: '', email: '', phoneCountry: 'IN', countryCode: '+91', phone: '', dob: '', nationality: '' },
  ]);

  const [maxTravelerCount, setMaxTravelerCount] = useState(1);

  const [addOns, setAddOns] = useState({
    travelInsurance: false,
    airportLounge: false,
    mealUpgrade: false,
    guidedTours: false,
  });

  const [bookingDetails, setBookingDetails] = useState({
    checkIn: '',
    checkOut: '',
    specialRequests: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentDetails, setPaymentDetails] = useState({
    upiId: '',
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    bankName: '',
    accountName: '',
    walletName: '',
    walletNumber: '',
  });
  const [terms, setTerms] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [isSavingBooking, setIsSavingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const getTodayDateValue = () => {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return localDate.toISOString().slice(0, 10);
  };

  const getNextDateValue = (dateValue) => {
    if (!dateValue) return getTodayDateValue();
    const date = new Date(`${dateValue}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return getTodayDateValue();
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
  };

  const getMinimumCheckInDate = () => getNextDateValue(getTodayDateValue());

  const getPaymentIconUrl = (iconName) => {
    try {
      return icons.getIcon(iconName, 'md').icon_url;
    } catch (error) {
      return '';
    }
  };

  const paymentOptions = [
    { id: 'upi', label: 'UPI', description: 'Pay using any UPI app', iconNames: ['upi'], color: '#FF8600' },
    { id: 'card', label: 'Credit / Debit Card', description: 'Visa, MasterCard, Rupay', iconNames: ['visa', 'mastercard', 'rupay'], color: '#1A365D' },
    { id: 'bank', label: 'Net Banking', description: 'All major banks supported', iconName: 'sbi', color: '#003366' },
    { id: 'wallet', label: 'Wallets', description: 'Paytm, PhonePe, Google Pay etc.', iconNames: ['phonepe', 'paytm', 'googlepay'], color: '#00A699' },
  ];

  const steps = [
    { number: 1, label: 'Travelers', icon: '👥' },
    { number: 2, label: 'Booking Details', icon: '📅' },
    { number: 3, label: 'Add-ons', icon: '✨' },
    { number: 4, label: 'Payment', icon: '💳' },
    { number: 5, label: 'Confirm', icon: '✓' },
  ];

  const validatePhoneNumber = (country, phoneNumber) => {
    if (!phoneNumber?.trim()) {
      return { valid: false, message: 'Phone number is required' };
    }

    const lengthError = validatePhoneNumberLength(phoneNumber.trim(), country);
    if (lengthError === 'TOO_SHORT' || lengthError === 'TOO_LONG' || lengthError === 'INVALID_LENGTH') {
      return {
        valid: false,
        message: getPhoneLengthMessage(country),
      };
    }

    const parsedNumber = parsePhoneNumberFromString(phoneNumber.trim(), country);
    const countryName = countryNames.of(country) || country;

    if (!parsedNumber || (parsedNumber.country && parsedNumber.country !== country)) {
      return {
        valid: false,
        message: `Enter a valid phone number for ${countryName}`,
      };
    }

    if (!parsedNumber.isPossible()) {
      return {
        valid: false,
        message: `The phone number length is not valid for ${countryName}`,
      };
    }

    if (!parsedNumber.isValid()) {
      return {
        valid: false,
        message: getPhoneLengthMessage(country),
      };
    }

    return { valid: true };
  };

  const validateTravelers = () => {
    for (let t of travelers.slice(0, maxTravelerCount)) {
      if (!t.fullName || !t.email || !t.phone || !t.dob || !t.nationality) {
        return false;
      }
      
      const phoneValidation = validatePhoneNumber(t.phoneCountry, t.phone);
      if (!phoneValidation.valid) {
        return false;
      }
    }
    return true;
  };

  const getMaxTripNights = () => {
    const match = pkg.duration.match(/(\d+)\s*Nights?/i);
    return match ? Number(match[1]) : 0;
  };

  const getDateDifferenceInDays = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;

    const diffMs = end.getTime() - start.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  };

  const validateBookingDetails = () => {
    if (bookingDetails.checkIn === '' || bookingDetails.checkOut === '') {
      return false;
    }

    const minimumCheckInDate = getMinimumCheckInDate();
    if (bookingDetails.checkIn < minimumCheckInDate || bookingDetails.checkOut < minimumCheckInDate) {
      return false;
    }

    const maxTripNights = getMaxTripNights();
    const tripNights = getDateDifferenceInDays(bookingDetails.checkIn, bookingDetails.checkOut);

    return tripNights > 0 && tripNights === maxTripNights;
  };

  const getTripRangeMessage = (startDate, endDate) => {
    const maxTripNights = getMaxTripNights();
    const tripNights = getDateDifferenceInDays(startDate, endDate);

    if (!startDate || !endDate) {
      return 'Please select both check-in and check-out dates.';
    }

    const minimumCheckInDate = getMinimumCheckInDate();
    if (startDate < minimumCheckInDate) {
      return 'Same-day check-in is not available. Please choose a future date to continue.';
    }

    if (endDate < minimumCheckInDate) {
      return 'Your check-out date has already passed. Please choose a future date to continue.';
    }

    if (tripNights <= 0) {
      return 'Your check-out date must be after your check-in date. Please choose a later date.';
    }

    if (tripNights < maxTripNights) {
      return `This package is valid for ${pkg.duration}. Your selected stay is ${tripNights} night(s), which is shorter than the package duration. Please choose exactly ${maxTripNights} night(s).`;
    }

    return `This package is valid for ${pkg.duration}. Your selected stay is ${tripNights} night(s), which is longer than the package duration. Please choose exactly ${maxTripNights} night(s).`;
  };

  const getDateValidationMessage = () => {
    const minimumCheckInDate = getMinimumCheckInDate();
    if (bookingDetails.checkIn && bookingDetails.checkIn < minimumCheckInDate) {
      return 'Same-day check-in is not available. Please choose a future date to continue.';
    }
    if (bookingDetails.checkOut && bookingDetails.checkOut < minimumCheckInDate) {
      return 'Your check-out date has already passed. Please choose a future date to continue.';
    }
    if (bookingDetails.checkIn && bookingDetails.checkOut) {
      const maxTripNights = getMaxTripNights();
      const tripNights = getDateDifferenceInDays(bookingDetails.checkIn, bookingDetails.checkOut);
      if (tripNights <= 0 || tripNights !== maxTripNights) {
        return getTripRangeMessage(bookingDetails.checkIn, bookingDetails.checkOut);
      }
    }
    return '';
  };

  const handleDateSelection = (field, value) => {
    const updatedDetails = { ...bookingDetails, [field]: value };
    setBookingDetails(updatedDetails);

    const minimumCheckInDate = getMinimumCheckInDate();
    if ((field === 'checkIn' || field === 'checkOut') && value && value < minimumCheckInDate) {
      return;
    }

    const maxTripNights = getMaxTripNights();
    if (!maxTripNights || !updatedDetails.checkIn || !updatedDetails.checkOut) {
      return;
    }

    const tripNights = getDateDifferenceInDays(updatedDetails.checkIn, updatedDetails.checkOut);

    if (tripNights <= 0) {
      alert('Check-in and check-out dates cannot be the same. Please select a valid checkout date after your check-in date.');
      return;
    }

    if (tripNights < maxTripNights) {
      alert(`This package is valid for ${pkg.duration}. Your selected stay is ${tripNights} night(s), which is shorter than the package duration. Please choose exactly ${maxTripNights} night(s).`);
    } else if (tripNights > maxTripNights) {
      alert(`This package is valid for ${pkg.duration}. Your selected stay is ${tripNights} night(s), which is longer than the package duration. Please choose exactly ${maxTripNights} night(s).`);
    }
  };

  const minimumCheckInDate = getMinimumCheckInDate();
  const checkoutMinDate = bookingDetails.checkIn > minimumCheckInDate
    ? getNextDateValue(bookingDetails.checkIn)
    : getNextDateValue(minimumCheckInDate);
  const dateValidationMessage = getDateValidationMessage();

  const validatePaymentDetails = () => {
    if (!paymentMethod) {
      return false;
    }

    if (paymentMethod === 'upi') {
      return paymentDetails.upiId.trim() !== '';
    }

    if (paymentMethod === 'card') {
      return paymentDetails.cardName.trim() !== '' &&
        paymentDetails.cardNumber.trim() !== '' &&
        paymentDetails.expiry.trim() !== '' &&
        paymentDetails.cvv.trim() !== '';
    }

    if (paymentMethod === 'bank') {
      return paymentDetails.bankName.trim() !== '' && paymentDetails.accountName.trim() !== '';
    }

    if (paymentMethod === 'wallet') {
      return paymentDetails.walletName.trim() !== '' && paymentDetails.walletNumber.trim() !== '';
    }

    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      const activeTravelers = travelers.slice(0, maxTravelerCount);
      
      for (let i = 0; i < activeTravelers.length; i++) {
        const t = activeTravelers[i];
        
        if (!t.fullName || !t.fullName.trim()) {
          alert(`Traveler ${i + 1}: Full Name is required`);
          return;
        }
        
        if (!t.email || !t.email.trim()) {
          alert(`Traveler ${i + 1}: Email is required`);
          return;
        }
        
        if (!t.phone || !t.phone.trim()) {
          alert(`Traveler ${i + 1}: Phone number is required`);
          return;
        }
        
        const phoneValidation = validatePhoneNumber(t.phoneCountry, t.phone);
        if (!phoneValidation.valid) {
          alert(`Traveler ${i + 1}: ${phoneValidation.message}`);
          return;
        }
        
        if (!t.dob) {
          alert(`Traveler ${i + 1}: Date of Birth is required`);
          return;
        }
        
        if (!t.nationality) {
          alert(`Traveler ${i + 1}: Nationality is required`);
          return;
        }
      }
    }
    if (currentStep === 2 && !validateBookingDetails()) {
      alert(getTripRangeMessage(bookingDetails.checkIn, bookingDetails.checkOut));
      return;
    }
    if (currentStep === 4 && !validatePaymentDetails()) {
      alert('Please enter the required payment details for your selected payment method');
      return;
    }
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTravelerChange = (id, field, value) => {
    setTravelers((currentTravelers) =>
      currentTravelers.map((traveler) =>
        traveler.id === id ? { ...traveler, [field]: value } : traveler
      )
    );
  };

  const handlePaymentDetailChange = (field, value) => {
    setPaymentDetails({ ...paymentDetails, [field]: value });
  };

  const handleAddOnsChange = (addon) => {
    setAddOns({ ...addOns, [addon]: !addOns[addon] });
  };

  const handleDeleteTraveler = (id) => {
    if (maxTravelerCount > 1) {
      setTravelers(travelers.filter(t => t.id !== id));
      setMaxTravelerCount(maxTravelerCount - 1);
    }
  };

  const handleBooking = async () => {
    if (!terms) {
      alert('Please accept terms and conditions');
      return;
    }

    if (!validateBookingDetails()) {
      alert(getTripRangeMessage(bookingDetails.checkIn, bookingDetails.checkOut));
      setCurrentStep(2);
      return;
    }

    setBookingError('');
    setIsSavingBooking(true);
    const generatedBookingId = `TG${Math.floor(Math.random() * 900000000 + 100000000)}`;
    try {
      await addTrip({
        type: 'booking',
        bookingId: generatedBookingId,
        tripName: pkg.name,
        destination: pkg.name,
        startDate: bookingDetails.checkIn,
        endDate: bookingDetails.checkOut,
        travelers: maxTravelerCount,
        duration: pkg.duration,
        totalAmount: Math.round(totalPrice * 1.1),
      });
      setBookingId(generatedBookingId);
      setBookingConfirmed(true);
      playBookingSuccessSound();
    } catch (error) {
      setBookingError(`Could not save your booking. ${error.message}`);
    } finally {
      setIsSavingBooking(false);
    }
  };

  const handleDownloadVoucher = async () => {
    const { jsPDF } = await import('jspdf');
    const primaryTraveler = travelers[0] || { email: 'your email', phone: '', countryCode: '+91' };
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const formatVoucherDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    pdf.setFillColor(14, 116, 144);
    pdf.rect(0, 0, pageWidth, 48, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(22);
    pdf.text('Travelgenie', margin, 20);
    pdf.setFontSize(15);
    pdf.text('BOOKING VOUCHER', margin, 34);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(`Booking ID: ${bookingId}`, pageWidth - margin, 34, { align: 'right' });

    let y = 64;
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text(pkg.name, margin, y);
    y += 12;

    const details = [
      ['Lead traveler', primaryTraveler.fullName || 'Guest'],
      ['Email', primaryTraveler.email || 'N/A'],
      ['Phone', `${primaryTraveler.countryCode || '+91'} ${primaryTraveler.phone || 'N/A'}`],
      ['Travel dates', `${formatVoucherDate(bookingDetails.checkIn)} to ${formatVoucherDate(bookingDetails.checkOut)}`],
      ['Travelers', `${maxTravelerCount} ${maxTravelerCount === 1 ? 'person' : 'people'}`],
      ['Package duration', pkg.duration],
    ];

    details.forEach(([label, value]) => {
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, y + 4, pageWidth - margin, y + 4);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(label, margin, y);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      const valueLines = pdf.splitTextToSize(String(value), pageWidth - margin * 2 - 50);
      pdf.text(valueLines, margin + 50, y);
      y += Math.max(15, valueLines.length * 5 + 8);
    });

    y += 5;
    pdf.setFillColor(240, 249, 255);
    pdf.roundedRect(margin, y, pageWidth - margin * 2, 27, 3, 3, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(51, 65, 85);
    pdf.text('Total amount', margin + 7, y + 11);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(2, 132, 199);
    pdf.text(`INR ${Math.round(totalPrice * 1.1).toLocaleString('en-IN')}`, pageWidth - margin - 7, y + 17, { align: 'right' });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Please keep this voucher for your travel records.', margin, 275);
    pdf.text(`Issued ${new Date().toLocaleDateString('en-IN')}`, pageWidth - margin, 275, { align: 'right' });

    pdf.save(`travelgenie-voucher-${bookingId}.pdf`);
  };

  if (!pkg) {
    return (
      <div className="min-h-screen bg-slate-50 py-20 text-center">
        <div className="mx-auto max-w-xl rounded-[32px] border border-slate-200 bg-white p-12 shadow-lg">
          <h1 className="text-3xl font-bold text-slate-950">Package not found</h1>
          <Link to="/packages" className="mt-8 inline-flex rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500">Back to packages</Link>
        </div>
      </div>
    );
  }

  const addOnPrices = {
    travelInsurance: 2999,
    airportLounge: 1500,
    mealUpgrade: 3500,
    guidedTours: 5000,
  };

  const addOnTotal = Object.entries(addOns).reduce((sum, [key, selected]) => {
    return selected ? sum + addOnPrices[key] : sum;
  }, 0);

  const basePrice = parseInt(pkg.price.replace(/[₹,]/g, ''));
  const totalPrice = basePrice + addOnTotal;

  if (bookingConfirmed) {
    const primaryTraveler = travelers[0] || { email: 'your email', phone: '', countryCode: '+91' };

    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10 text-slate-950">
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
          {confettiPieces.map((piece, index) => (
            <motion.span
              key={index}
              initial={{ y: -30, x: 0, opacity: 1, rotate: 0 }}
              animate={{ y: '105vh', x: piece.drift, opacity: [1, 1, 0.8], rotate: piece.rotation }}
              transition={{ duration: piece.duration, delay: piece.delay, ease: 'easeIn' }}
              className="absolute top-0 rounded-sm"
              style={{
                left: piece.left,
                width: piece.width,
                height: piece.height,
                backgroundColor: piece.color,
              }}
            />
          ))}
        </div>
        <div className="mx-auto max-w-3xl rounded-[28px] bg-slate-100 p-6 text-center shadow-none">
          <motion.h1
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 14 }}
            className="text-3xl font-bold text-sky-700"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Booking Confirmed!
          </motion.h1>
          <p className="mt-3 text-xl italic text-slate-600">Your booking has been recorded successfully.</p>

          <motion.div
            initial={{ scale: 0, rotate: -35, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 12, delay: 0.12 }}
            className="relative mx-auto mt-8 flex h-32 w-32 items-center justify-center"
          >
            <svg viewBox="0 0 120 120" className="h-32 w-32" aria-label="Booking success">
              <circle cx="60" cy="60" r="48" fill="#dff6ee" />
              <path
                d="M35 63 L52 80 L85 43"
                fill="none"
                stroke="#1bbd73"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          <h2 className="mt-7 text-3xl font-bold text-sky-700" style={{ fontFamily: 'Georgia, serif' }}>Congratulations!</h2>
          <p className="mt-3 text-xl text-slate-600">Keep your booking ID for future reference.</p>
          <p className="mt-3 text-xl font-semibold text-emerald-600">Booking ID: {bookingId}</p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-center rounded-[18px] border border-slate-200 bg-slate-50 px-5 py-4 shadow-sm">
              <div className="mr-3 text-3xl text-sky-700">✉️</div>
              <div className="text-left">
                <p className="text-lg font-semibold text-slate-900">Booking contact</p>
                <p className="mt-1 text-base text-slate-600">{primaryTraveler.email}</p>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-[18px] border border-slate-200 bg-slate-50 px-5 py-4 shadow-sm">
              <div className="mr-3 text-3xl text-sky-700">📞</div>
              <div className="text-left">
                <p className="text-lg font-semibold text-slate-900">Traveler phone</p>
                <p className="mt-1 text-base text-slate-600">{primaryTraveler.countryCode} {primaryTraveler.phone}</p>
              </div>
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <button
              onClick={handleDownloadVoucher}
              className="flex items-center justify-center gap-3 rounded-[16px] border border-slate-300 bg-slate-50 px-5 py-4 text-xl font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
            >
              <span className="text-2xl">↓</span>
              Download PDF
            </button>

            <button
              onClick={() => navigate('/my-trips')}
              className="flex items-center justify-center gap-3 rounded-[16px] bg-gradient-to-r from-sky-600 to-blue-600 px-5 py-4 text-xl font-semibold text-white shadow-lg transition hover:from-sky-700 hover:to-blue-700"
            >
              Go to My Trips
              <span className="text-2xl">→</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 py-12">
      <div className="mx-auto max-w-6xl px-6">
        {/* Header */}
        <div className="mb-12">
          <Link to={`/packages/${slug}`} className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">← Back to package</Link>
        </div>

        <div className="grid gap-8">
          {/* Main Content */}
          <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft w-full">
            {/* Package Summary */}
            <div className="mb-8 flex items-center justify-between gap-6 pb-8 border-b border-slate-200">
              <div className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Trip Summary</p>
                <h1 className="mt-2 text-3xl font-bold text-slate-950">{pkg.name}</h1>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span>📅 {pkg.duration}</span>
                  <span>⭐ 4.6 Rating</span>
                  <span>🏨 {pkg.hotels[0]?.name}</span>
                </div>
              </div>
              <img src={pkg.image} alt={pkg.name} className="h-24 w-24 rounded-[20px] object-cover shadow-lg" />
            </div>

            {/* Step 1: Travelers */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-slate-950">Enter Traveler Details</h2>
                  <p className="mt-2 text-sm text-slate-500">Fill in traveler information</p>
                </div>
                
                {/* Render Traveler Forms Based on maxTravelerCount */}
                {travelers.slice(0, maxTravelerCount).map((traveler, idx) => (
                  <div key={traveler.id} className="rounded-[24px] border border-slate-200 bg-white p-8 relative">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-lg font-semibold text-slate-950">Traveler {idx + 1}</p>
                      {idx > 0 && (
                        <button
                          onClick={() => handleDeleteTraveler(traveler.id)}
                          className="flex items-center gap-2 rounded-[8px] bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                    
                    {/* Full Name and Email Row */}
                    <div className="grid gap-4 sm:grid-cols-2 mb-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                        <input
                          type="text"
                          placeholder="Enter your full name"
                          value={traveler.fullName}
                          onChange={(e) => handleTravelerChange(traveler.id, 'fullName', e.target.value)}
                          className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                        <input
                          type="email"
                          placeholder="Enter email address"
                          value={traveler.email}
                          onChange={(e) => handleTravelerChange(traveler.id, 'email', e.target.value)}
                          className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Mobile Number and DOB Row */}
                    <div className="grid gap-4 sm:grid-cols-2 mb-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Mobile Number</label>
                        <div className="flex gap-2">
                          <select
                            value={traveler.phoneCountry}
                            onChange={(e) => {
                              const selectedCountry = callingCodeOptions.find(
                                (option) => option.country === e.target.value
                              );
                              if (selectedCountry) {
                                handleTravelerChange(traveler.id, 'phoneCountry', selectedCountry.country);
                                handleTravelerChange(traveler.id, 'countryCode', selectedCountry.code);
                              }
                            }}
                            aria-label="Country calling code"
                            className="w-40 shrink-0 rounded-[12px] border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 transition focus:border-sky-600 focus:outline-none"
                          >
                            {callingCodeOptions.map(({ country, name, code }) => (
                              <option key={country} value={country}>
                                {name} ({code})
                              </option>
                            ))}
                          </select>
                          <input
                            type="tel"
                            placeholder="Enter mobile number"
                            value={traveler.phone}
                            onChange={(e) => handleTravelerChange(traveler.id, 'phone', e.target.value)}
                            className={`min-w-0 flex-1 rounded-[12px] border bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none ${
                              traveler.phone && !validatePhoneNumber(traveler.phoneCountry, traveler.phone).valid
                                ? 'border-red-400 focus:border-red-600'
                                : 'border-slate-300 focus:border-sky-600'
                            }`}
                          />
                        </div>
                        {traveler.phone && !validatePhoneNumber(traveler.phoneCountry, traveler.phone).valid && (
                          <p className="mt-2 text-sm text-red-600 font-semibold">{validatePhoneNumber(traveler.phoneCountry, traveler.phone).message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Date of Birth</label>
                        <input
                          type="date"
                          value={traveler.dob}
                          onChange={(e) => handleTravelerChange(traveler.id, 'dob', e.target.value)}
                          className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Nationality */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Nationality</label>
                      <input
                        type="text"
                        value={traveler.nationality}
                        onChange={(e) => handleTravelerChange(traveler.id, 'nationality', e.target.value)}
                        placeholder="Enter nationality (for example, Indian)"
                        className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-sky-600 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}

                {/* Add Another Traveler Button */}
                {maxTravelerCount < 6 && (
                  <button
                    onClick={() => setMaxTravelerCount(maxTravelerCount + 1)}
                    className="w-full rounded-[16px] border-2 border-dashed border-sky-400 bg-sky-50 px-6 py-4 text-center font-semibold text-sky-600 transition hover:border-sky-500 hover:bg-sky-100"
                  >
                    + Add Another Traveler
                  </button>
                )}
              </div>
            )}

            {/* Step 2: Booking Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Booking Details</h2>
                  <p className="mt-2 text-sm text-slate-500">When would you like to travel?</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-check-in" className="text-sm font-semibold text-slate-700">Check-in Date *</label>
                    <input
                      id="booking-check-in"
                      type="date"
                      min={minimumCheckInDate}
                      value={bookingDetails.checkIn}
                      onChange={(e) => handleDateSelection('checkIn', e.target.value)}
                      aria-invalid={Boolean(bookingDetails.checkIn && bookingDetails.checkIn < minimumCheckInDate)}
                      aria-describedby="booking-date-guidance"
                      className="mt-2 w-full rounded-[16px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="booking-check-out" className="text-sm font-semibold text-slate-700">Check-out Date *</label>
                    <input
                      id="booking-check-out"
                      type="date"
                      min={checkoutMinDate}
                      value={bookingDetails.checkOut}
                      onChange={(e) => handleDateSelection('checkOut', e.target.value)}
                      aria-invalid={Boolean(bookingDetails.checkOut && bookingDetails.checkOut < minimumCheckInDate)}
                      aria-describedby="booking-date-guidance"
                      className="mt-2 w-full rounded-[16px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>
                {dateValidationMessage && (
                  <div
                    id="booking-date-guidance"
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
                  >
                    {dateValidationMessage}
                  </div>
                )}
                <div>
                  <label className="text-sm font-semibold text-slate-700">Special Requests (Optional)</label>
                  <textarea
                    value={bookingDetails.specialRequests}
                    onChange={(e) => setBookingDetails({ ...bookingDetails, specialRequests: e.target.value })}
                    placeholder="Any special requirements or preferences..."
                    className="mt-2 w-full rounded-[16px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-500 transition focus:border-sky-600 focus:outline-none"
                    rows="4"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Add-ons */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Enhance Your Trip</h2>
                  <p className="mt-2 text-sm text-slate-500">Add optional services to your package</p>
                </div>
                <div className="space-y-3">
                  {[
                    { key: 'travelInsurance', label: 'Travel Insurance', price: 2999, desc: 'Comprehensive coverage for peace of mind' },
                    { key: 'airportLounge', label: 'Airport Lounge Access', price: 1500, desc: 'Premium lounge access at departure' },
                    { key: 'mealUpgrade', label: 'Premium Meal Upgrade', price: 3500, desc: 'Upgrade all meals to premium cuisine' },
                    { key: 'guidedTours', label: 'Guided Tours Package', price: 5000, desc: 'Expert guides for all destinations' },
                  ].map(addon => (
                    <label key={addon.key} className="flex cursor-pointer items-center gap-4 rounded-[16px] border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100">
                      <input
                        type="checkbox"
                        checked={addOns[addon.key]}
                        onChange={() => handleAddOnsChange(addon.key)}
                        className="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-950">{addon.label}</p>
                        <p className="text-sm text-slate-600">{addon.desc}</p>
                      </div>
                      <p className="font-semibold text-sky-600">+₹{addon.price.toLocaleString('en-IN')}</p>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Payment Method */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Select Payment Method</h2>
                  <p className="mt-2 text-sm text-slate-500">Choose a payment option</p>
                </div>
                <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                  <div className="space-y-3">
                    {paymentOptions.map(method => {
                      const iconNames = method.iconNames || [method.iconName];
                      const displayIcons = iconNames.filter(Boolean);
                      const isSelected = paymentMethod === method.id;

                      return (
                        <div key={method.id} className="space-y-3">
                          <label 
                            className="flex cursor-pointer items-center gap-4 rounded-[16px] border-2 p-4 transition hover:shadow-md" 
                            style={{ 
                              borderColor: isSelected ? '#0ea5e9' : '#e2e8f0', 
                              backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                            }}
                          >
                            <input
                              type="radio"
                              name="payment"
                              value={method.id}
                              checked={isSelected}
                              onClick={() => setPaymentMethod(prev => prev === method.id ? '' : method.id)}
                              onChange={() => {}}
                              className="h-5 w-5"
                            />
                            <div
                              className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 shadow-sm"
                              style={{ backgroundColor: method.color + '20' }}
                            >
                              {displayIcons.length > 1 ? (
                                <div className="flex items-center gap-2">
                                  {displayIcons.map(iconName => (
                                    <img
                                      key={iconName}
                                      src={getPaymentIconUrl(iconName)}
                                      alt={iconName}
                                      className="h-7 w-7 rounded object-contain"
                                    />
                                  ))}
                                </div>
                              ) : (
                                <img
                                  src={getPaymentIconUrl(displayIcons[0])}
                                  alt={method.label}
                                  className="h-8 w-8 rounded object-contain"
                                />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-slate-950">{method.label}</p>
                              <p className="text-xs text-slate-600">{method.description}</p>
                            </div>
                          </label>

                          {isSelected && method.id === 'upi' && (
                            <div className="rounded-[18px] border border-sky-200 bg-sky-50 p-4 shadow-sm">
                              <label className="mb-2 block text-sm font-semibold text-slate-700">UPI ID</label>
                              <input
                                type="text"
                                value={paymentDetails.upiId}
                                onChange={(e) => handlePaymentDetailChange('upiId', e.target.value)}
                                placeholder="yourname@upi"
                                className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                              />
                            </div>
                          )}

                          {isSelected && method.id === 'card' && (
                            <div className="rounded-[18px] border border-sky-200 bg-sky-50 p-4 shadow-sm space-y-4">
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Name on Card</label>
                                <input
                                  type="text"
                                  value={paymentDetails.cardName}
                                  onChange={(e) => handlePaymentDetailChange('cardName', e.target.value)}
                                  placeholder="Enter cardholder name"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Card Number</label>
                                <input
                                  type="text"
                                  value={paymentDetails.cardNumber}
                                  onChange={(e) => handlePaymentDetailChange('cardNumber', e.target.value)}
                                  placeholder="1234 5678 9012 3456"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                              <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                  <label className="block text-sm font-semibold text-slate-700 mb-2">Expiry</label>
                                  <input
                                    type="text"
                                    value={paymentDetails.expiry}
                                    onChange={(e) => handlePaymentDetailChange('expiry', e.target.value)}
                                    placeholder="MM/YY"
                                    className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-semibold text-slate-700 mb-2">CVV</label>
                                  <input
                                    type="password"
                                    value={paymentDetails.cvv}
                                    onChange={(e) => handlePaymentDetailChange('cvv', e.target.value)}
                                    placeholder="123"
                                    className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {isSelected && method.id === 'bank' && (
                            <div className="rounded-[18px] border border-sky-200 bg-sky-50 p-4 shadow-sm space-y-4">
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Bank Name</label>
                                <input
                                  type="text"
                                  value={paymentDetails.bankName}
                                  onChange={(e) => handlePaymentDetailChange('bankName', e.target.value)}
                                  placeholder="State Bank of India"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Account Holder Name</label>
                                <input
                                  type="text"
                                  value={paymentDetails.accountName}
                                  onChange={(e) => handlePaymentDetailChange('accountName', e.target.value)}
                                  placeholder="Enter account holder name"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {isSelected && method.id === 'wallet' && (
                            <div className="rounded-[18px] border border-sky-200 bg-sky-50 p-4 shadow-sm space-y-4">
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Wallet Provider</label>
                                <input
                                  type="text"
                                  value={paymentDetails.walletName}
                                  onChange={(e) => handlePaymentDetailChange('walletName', e.target.value)}
                                  placeholder="Paytm / PhonePe / Google Pay"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Wallet Number / Mobile</label>
                                <input
                                  type="tel"
                                  value={paymentDetails.walletNumber}
                                  onChange={(e) => handlePaymentDetailChange('walletNumber', e.target.value)}
                                  placeholder="Enter mobile number linked to wallet"
                                  className="w-full rounded-[12px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-600 focus:outline-none"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="flex h-[440px] w-[440px] max-w-full items-center justify-center rounded-[24px] border border-sky-200 bg-gradient-to-br from-sky-50 to-blue-50 p-8 shadow-sm">
                    <div className="text-center">
                      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm ring-4 ring-sky-100">
                        <span className="text-3xl">🛡️</span>
                      </div>
                      <p className="text-[2rem] font-bold leading-none tracking-tight text-sky-900">Payment</p>
                      <p className="mt-2 text-base font-semibold text-sky-700">Method Selected</p>
                      <p className="mt-3 text-sm text-sky-600">Review your payment details before confirming</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Confirm */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Review & Confirm</h2>
                  <p className="mt-2 text-sm text-slate-500">Please review your booking details before confirming</p>
                </div>
                {bookingError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{bookingError}</p>}

                <div className="space-y-4">
                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-6">
                    <h3 className="font-semibold text-slate-950">Travelers</h3>
                    <div className="mt-4 space-y-2">
                      {travelers.slice(0, maxTravelerCount).map((t, idx) => (
                        <p key={idx} className="text-sm text-slate-700">{idx + 1}. {t.fullName} ({t.email}) • {t.countryCode} {t.phone}</p>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-6">
                    <h3 className="font-semibold text-slate-950">Booking Details</h3>
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                      <p>Check-in: {new Date(bookingDetails.checkIn).toLocaleDateString()}</p>
                      <p>Check-out: {new Date(bookingDetails.checkOut).toLocaleDateString()}</p>
                      <p>Duration: {pkg.duration}</p>
                      {bookingDetails.specialRequests && <p>Special Requests: {bookingDetails.specialRequests}</p>}
                    </div>
                  </div>

                  {Object.values(addOns).some(v => v) && (
                    <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-6">
                      <h3 className="font-semibold text-slate-950">Add-ons</h3>
                      <div className="mt-4 space-y-2 text-sm text-slate-700">
                        {addOns.travelInsurance && <p>✓ Travel Insurance</p>}
                        {addOns.airportLounge && <p>✓ Airport Lounge Access</p>}
                        {addOns.mealUpgrade && <p>✓ Premium Meal Upgrade</p>}
                        {addOns.guidedTours && <p>✓ Guided Tours Package</p>}
                      </div>
                    </div>
                  )}

                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-6">
                    <h3 className="font-semibold text-slate-950">Payment Method</h3>
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                      <p><span className="font-semibold text-slate-900">Selected:</span> {paymentOptions.find(option => option.id === paymentMethod)?.label || 'Not selected'}</p>

                      {paymentMethod === 'upi' && (
                        <p><span className="font-semibold text-slate-900">UPI ID:</span> {paymentDetails.upiId || 'Not added'}</p>
                      )}

                      {paymentMethod === 'card' && (
                        <>
                          <p><span className="font-semibold text-slate-900">Name:</span> {paymentDetails.cardName || 'Not added'}</p>
                          <p><span className="font-semibold text-slate-900">Card Number:</span> {paymentDetails.cardNumber || 'Not added'}</p>
                          <p><span className="font-semibold text-slate-900">Expiry:</span> {paymentDetails.expiry || 'Not added'}</p>
                        </>
                      )}

                      {paymentMethod === 'bank' && (
                        <>
                          <p><span className="font-semibold text-slate-900">Bank:</span> {paymentDetails.bankName || 'Not added'}</p>
                          <p><span className="font-semibold text-slate-900">Account Holder:</span> {paymentDetails.accountName || 'Not added'}</p>
                        </>
                      )}

                      {paymentMethod === 'wallet' && (
                        <>
                          <p><span className="font-semibold text-slate-900">Wallet:</span> {paymentDetails.walletName || 'Not added'}</p>
                          <p><span className="font-semibold text-slate-900">Mobile / Number:</span> {paymentDetails.walletNumber || 'Not added'}</p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[20px] border-2 border-sky-300 bg-gradient-to-br from-sky-50 to-blue-50 p-6">
                    <h3 className="font-semibold text-slate-950">Final Price Summary</h3>
                    <div className="mt-4 space-y-3">
                      <div className="flex justify-between gap-4 pb-3 border-b border-sky-200">
                        <span className="text-slate-700">Base Package</span>
                        <span className="font-semibold text-slate-900">₹{basePrice.toLocaleString('en-IN')}</span>
                      </div>
                      {Object.entries(addOns).map(([key, selected]) => 
                        selected && (
                          <div key={key} className="flex justify-between gap-4">
                            <span className="text-slate-700">{key === 'travelInsurance' ? 'Travel Insurance' : key === 'airportLounge' ? 'Airport Lounge' : key === 'mealUpgrade' ? 'Meal Upgrade' : 'Guided Tours'}</span>
                            <span className="font-semibold text-slate-900">+₹{addOnPrices[key].toLocaleString('en-IN')}</span>
                          </div>
                        )
                      )}
                      <div className="flex justify-between gap-4 py-3 border-t border-b border-sky-200">
                        <span className="text-slate-700">Subtotal</span>
                        <span className="font-semibold text-slate-900">₹{totalPrice.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-700">Taxes & Fees (10%)</span>
                        <span className="font-semibold text-slate-900">+₹{Math.round(totalPrice * 0.1).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="mt-4 flex justify-between gap-4 rounded-[16px] bg-white p-4">
                        <span className="text-lg font-bold text-slate-950">Total Amount</span>
                        <span className="text-2xl font-bold text-sky-600">₹{Math.round(totalPrice * 1.1).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-xs text-center text-slate-600 mt-2">Per person for {maxTravelerCount} traveler(s) | {pkg.duration}</p>
                    </div>
                  </div>
                </div>

                <section className="space-y-3 rounded-[16px] border border-slate-200 bg-slate-50 p-4">
                  <div className="space-y-2">
                    <details className="rounded-xl border border-slate-200 bg-white">
                      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-900">
                        Terms & Conditions
                      </summary>
                      <p className="px-4 pb-4 text-sm leading-6 text-slate-600">
                        Please review your selected package, travel dates, traveler details, inclusions, exclusions, and total price before confirming. Package availability and any requested changes are subject to the travel provider’s terms.
                      </p>
                    </details>
                    <details className="rounded-xl border border-slate-200 bg-white">
                      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-900">
                        Cancellation Policy
                      </summary>
                      <p className="px-4 pb-4 text-sm leading-6 text-slate-600">
                        Cancellation deadlines, applicable fees, and refund eligibility vary by package and travel provider. Review the cancellation terms that apply to your selected package before confirming.
                      </p>
                    </details>
                    <details className="rounded-xl border border-slate-200 bg-white">
                      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-900">
                        Privacy Policy
                      </summary>
                      <p className="px-4 pb-4 text-sm leading-6 text-slate-600">
                        Your contact and traveler information is used to manage your booking and provide trip-related assistance. Where needed to arrange your trip, relevant details may be shared with the travel providers involved in your package.
                      </p>
                    </details>
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-3">
                    <input
                      type="checkbox"
                      checked={terms}
                      onChange={(e) => setTerms(e.target.checked)}
                      className="mt-1 h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />
                    <span className="text-sm text-slate-700">
                      I have read and agree to the Terms & Conditions, Cancellation Policy, and Privacy Policy.
                    </span>
                  </label>
                </section>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-12 flex items-center justify-between gap-4">
          <button
            onClick={handlePrevStep}
            disabled={currentStep === 1}
            className="rounded-full border border-slate-300 bg-white px-8 py-4 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          
          <div className="text-sm font-semibold text-slate-600">
            Step {currentStep} of {steps.length}
          </div>

          {currentStep === steps.length ? (
            <button
              onClick={handleBooking}
              disabled={!terms || isSavingBooking}
              className="rounded-full bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-4 font-semibold text-white shadow-lg transition hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-sky-700 hover:to-blue-700"
            >
              {isSavingBooking ? 'Saving Booking…' : 'Confirm Booking'}
            </button>
          ) : (
            <button
              onClick={handleNextStep}
              className="rounded-full bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-4 font-semibold text-white shadow-lg transition hover:shadow-xl hover:from-sky-700 hover:to-blue-700"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
