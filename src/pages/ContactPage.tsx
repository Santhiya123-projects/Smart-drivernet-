import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { RouteMap } from '../components/common/RouteMap';
import { CITY_COORDINATES } from '../utils/format';

export function ContactPage() {
  const { websiteContent, pushToast } = useDriverNet();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [subject, setSubject] = useState('Acting Driver Booking Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mobile.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include a short message describing your trip or requirement.');
      return;
    }

    setError('');
    setSubmitted(true);
    pushToast('Inquiry prepared', 'You can also send directly via your email client or WhatsApp.', 'success');
  };

  const mailtoHref = `mailto:${websiteContent.supportEmail}?subject=${encodeURIComponent(
    `[DriverNet] ${subject} — ${name}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nMobile: ${mobile}\n\n${message}`
  )}`;

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-950 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-sm font-medium text-cyan-300">Contact & Dispatch Support</p>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight">
            Get in touch with DriverNet
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Need help hiring a temporary acting driver, onboarding corporate fleets, or registering as a driver partner? Reach us directly via WhatsApp, phone, or email.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl text-slate-900 mb-2">Send us a message</h2>
          <p className="text-sm text-slate-500 mb-6">
            Client-side validated form — submits via your email app (`mailto:`) with no backend required.
          </p>

          {submitted ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-semibold text-lg text-emerald-950">
                    Message validated & ready to send
                  </h3>
                  <p className="text-sm text-emerald-800 mt-1">
                    Thank you, {name}. Click below to open your email client with the message pre-filled, or message our team immediately on WhatsApp.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  <Mail className="w-4 h-4" />
                  <span>Open Email App</span>
                </a>
                <WhatsAppButton
                  phone={websiteContent.whatsappNumber}
                  message={`Hi DriverNet, my name is ${name} (${mobile}). Subject: ${subject}. ${message}`}
                  label="Send via WhatsApp"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMobile('');
                    setMessage('');
                  }}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-white"
                >
                  Send Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98400 00000"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option>Acting Driver Booking Inquiry</option>
                    <option>Outstation & Multi-Day Trip Quote</option>
                    <option>Driver Partner Registration</option>
                    <option>Corporate / Event Account</option>
                    <option>Feedback or Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Message</label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your vehicle type, date, pickup city, and trip requirements..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>

        {/* Contact Details & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-950 text-white rounded-2xl p-6 space-y-5">
            <h2 className="font-display font-bold text-xl">Direct Dispatch Channels</h2>
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">Headquarters</div>
                  <div className="text-white mt-0.5">{websiteContent.headquartersAddress}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">Support Desk</div>
                  <a href={`tel:${websiteContent.supportPhone}`} className="text-white font-mono tabular-nums mt-0.5 block">
                    {websiteContent.supportPhone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">Email</div>
                  <a href={`mailto:${websiteContent.supportEmail}`} className="text-white mt-0.5 block">
                    {websiteContent.supportEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <WhatsAppButton
                phone={websiteContent.whatsappNumber}
                message="Hello DriverNet support, I have a question about hiring an acting driver."
                label={`WhatsApp ${websiteContent.whatsappNumber}`}
                className="w-full"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-display font-semibold text-base text-slate-900 mb-3">
              Chennai Dispatch Hub
            </h3>
            <RouteMap
              pickupCoords={CITY_COORDINATES.Chennai}
              pickupLabel="DriverNet Headquarters, Gopalapuram, Chennai"
              heightClass="h-56"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
