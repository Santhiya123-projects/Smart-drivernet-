import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useDriverNet } from '../../context/DriverNetContext';
import { WhatsAppButton } from './WhatsAppButton';

export function Footer() {
  const { websiteContent, services } = useDriverNet();
  const topServices = services.filter((s) => s.active).slice(0, 6);

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="text-2xl font-display font-bold tracking-tight text-white">
              DriverNet
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Smart Acting Driver Network System. You own the vehicle — we connect you with trusted,
              licence-verified professional acting drivers anytime, anywhere.
            </p>
            <div className="flex items-start gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Acting driver service only. Not a car or vehicle rental platform.</span>
            </div>
            <div className="pt-1">
              <WhatsAppButton
                phone={websiteContent.whatsappNumber}
                message="Hello DriverNet! I would like to hire a professional acting driver for my vehicle."
                label={`WhatsApp ${websiteContent.whatsappNumber}`}
              />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/drivers" className="hover:text-white transition-colors">
                  Search Acting Drivers
                </Link>
              </li>
              <li>
                <Link to="/vehicles" className="hover:text-white transition-colors">
                  Vehicle Categories
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  All Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact & Support
                </Link>
              </li>
            </ul>

            <h3 className="text-sm font-display font-semibold text-white mt-6 mb-3">Portals</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/customer" className="hover:text-cyan-300 transition-colors">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link to="/driver" className="hover:text-teal-300 transition-colors">
                  Driver Portal & Registration
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-amber-300 transition-colors">
                  Admin Management Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-4">Customer Services</h3>
            <ul className="space-y-2.5 text-sm">
              {topServices.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/drivers?service=${encodeURIComponent(service.id)}`}
                    className="hover:text-white transition-colors"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-display font-semibold text-white mb-4">Contact Information</h3>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{websiteContent.headquartersAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`tel:${websiteContent.supportPhone}`} className="hover:text-white transition-colors font-mono tabular-nums">
                  {websiteContent.supportPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`mailto:${websiteContent.supportEmail}`} className="hover:text-white transition-colors">
                  {websiteContent.supportEmail}
                </a>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs text-slate-500 mb-2">Connect</p>
              <div className="flex items-center gap-4 text-xs text-slate-300">
                <Link to="/contact" className="hover:text-white transition-colors">
                  Instagram
                </Link>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <Link to="/contact" className="hover:text-white transition-colors">
                  LinkedIn
                </Link>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <Link to="/contact" className="hover:text-white transition-colors">
                  YouTube
                </Link>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <Link to="/contact" className="hover:text-white transition-colors">
                  X
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DriverNet Mobility Services. All rights reserved.</p>
          <p>Interactive Frontend Demonstration · Data saved locally in your browser (LocalStorage).</p>
        </div>
      </div>
    </footer>
  );
}
