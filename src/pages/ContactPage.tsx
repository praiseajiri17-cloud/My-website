import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildConciergeWhatsAppUrl } from '../utils/format';

export const ContactPage: React.FC = () => {
  const { settings, pushToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Sizing & Fit Guidance');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = buildConciergeWhatsAppUrl(
    settings.whatsappNumber,
    'Hello SAGE LUXURIES Concierge, I would like assistance with an inquiry.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email address, and inquiry message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
    pushToast('Inquiry Received', 'Our Benin City concierge will respond promptly.', 'gold');
  };

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-14 lg:py-20 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
            Client Concierge
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            Direct Assistance & Private Appointments
          </h1>
          <p className="text-sm sm:text-base text-[#9C978E] max-w-2xl">
            Reach our team in Benin City for sizing consultations, corporate bulk orders, and
            nationwide Nigerian dispatch updates.
          </p>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Contact Information Cards */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 bg-[#131316] border border-white/8 space-y-3">
            <div className="flex items-center gap-2.5 text-[#C9A86A]">
              <MessageCircle className="w-5 h-5" />
              <h2 className="font-serif text-xl text-[#F5F2EC]">WhatsApp Ordering & Concierge</h2>
            </div>
            <p className="text-sm text-[#9C978E]">
              Fastest channel for instant availability confirmation and live order assistance.
            </p>
            <p className="font-mono text-sm text-[#F5F2EC] tabular-nums">
              {settings.whatsappNumber}
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 px-5 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>

          <div className="p-6 bg-[#131316] border border-white/8 space-y-4">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#C9A86A] shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#8E897F]">
                  Customer Service Line
                </p>
                <a
                  href={`tel:${settings.customerServicePhone}`}
                  className="text-sm font-mono tabular-nums text-[#F5F2EC] hover:text-[#C9A86A]"
                >
                  {settings.customerServicePhone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#C9A86A] shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#8E897F]">
                  Official Email
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-sm text-[#F5F2EC] hover:text-[#C9A86A]"
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#C9A86A] shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#8E897F]">
                  Atelier Location & Coverage
                </p>
                <p className="text-sm text-[#F5F2EC]">{settings.location}</p>
                <p className="text-xs text-[#9C978E] mt-0.5">
                  Nationwide Courier Delivery across all 36 States & FCT Abuja
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-[#131316] border border-white/10">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#C9A86A] mx-auto" />
              <h2 className="font-serif text-3xl font-medium">Message Received</h2>
              <p className="text-sm text-[#A6A197] max-w-md mx-auto">
                Thank you, {name}. Our client relations team will reply to {email} shortly. For
                urgent sizing or dispatch matters, please message us directly on WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="h-10 px-5 border border-white/20 hover:border-[#C9A86A] text-xs font-medium"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-medium">Send a Private Inquiry</h2>
                <p className="text-xs text-[#8E897F] mt-1">
                  Response time: Within 2 business hours (Mon–Sat, 9:00 AM – 6:00 PM WAT).
                </p>
              </div>

              {error && (
                <p className="p-3 bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs text-[#A6A197]">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Osagie Igbinovia"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/12 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs text-[#A6A197]">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/12 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="block text-xs text-[#A6A197]">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234..."
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/12 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-xs text-[#A6A197]">
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/12 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  >
                    <option value="Sizing & Fit Guidance">Sizing & Fit Guidance</option>
                    <option value="Existing Order Inquiry">Existing Order Inquiry</option>
                    <option value="Corporate & Gifting Orders">Corporate & Gifting Orders</option>
                    <option value="Care & Resoling">Care & Resoling</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs text-[#A6A197]">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your preferred silhouette, EU size, or delivery question..."
                  className="w-full p-3.5 bg-[#0A0A0B] border border-white/12 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <button
                type="submit"
                className="h-12 px-8 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide transition-colors"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
