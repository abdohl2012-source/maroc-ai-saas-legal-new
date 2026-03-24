import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Scale, Users, Gavel, Briefcase, Star, Phone, Mail, MapPin, Clock } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="flex-1 bg-[#001a33] text-white">
      {/* Hero Section */}
      <section className="relative px-4 py-32 text-center overflow-hidden">
        <img src="https://picsum.photos/seed/justice/1920/1080" alt="Justice" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-4xl mx-auto space-y-8"
        >
          <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight">
            Experienced Legal <br />Counsel <span className="text-[#d4af37]">You Can Trust</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            For over 30 years, MarocLegal has been providing exceptional legal representation. We fight for your rights with dedication, expertise, and unwavering commitment to justice.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/upload" className="bg-[#d4af37] text-[#001a33] font-bold text-lg px-10 py-4 rounded hover:bg-[#b8973b] transition-all">
              Schedule Free Consultation
            </Link>
            <Link to="/results" className="text-white font-medium text-lg px-10 py-4 rounded border border-white/20 hover:bg-white/10 transition-all">
              View Our Results
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Practice Areas */}
      <section className="px-4 py-20 bg-white text-[#001a33]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-serif font-bold text-center mb-16 text-[#001a33]">Practice Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Scale />, title: 'Personal Injury', desc: 'Comprehensive representation for accident victims.' },
              { icon: <Briefcase />, title: 'Corporate Law', desc: 'Strategic legal counsel for businesses.' },
              { icon: <Users />, title: 'Family Law', desc: 'Compassionate guidance through family matters.' }
            ].map((area, i) => (
              <div key={i} className="p-8 border border-gray-200 text-center hover:shadow-lg transition-all">
                <div className="text-[#d4af37] mb-4 flex justify-center">{area.icon}</div>
                <h3 className="font-bold text-xl mb-2">{area.title}</h3>
                <p className="text-gray-600">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Booking */}
      <section className="px-4 py-20 bg-[#001a33]">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">
          <div className="space-y-8">
            <h2 className="text-4xl font-serif font-bold text-[#d4af37]">Schedule Your Free Consultation</h2>
            <p className="text-gray-300">Take the first step toward resolving your legal matter. Our team is ready to listen, advise, and fight for your rights.</p>
            <div className="space-y-4 text-gray-300">
              <div className="flex items-center gap-3"><MapPin className="text-[#d4af37]" /> 123 Legal Avenue, Casablanca</div>
              <div className="flex items-center gap-3"><Phone className="text-[#d4af37]" /> (123) 456-7890</div>
              <div className="flex items-center gap-3"><Mail className="text-[#d4af37]" /> contact@maroclegal.com</div>
              <div className="flex items-center gap-3"><Clock className="text-[#d4af37]" /> Mon-Fri: 8AM - 6PM</div>
            </div>
          </div>
          <div className="bg-white p-8 rounded text-[#001a33]">
            <h3 className="text-2xl font-bold mb-6">Request a Consultation</h3>
            <form className="space-y-4">
              <input type="text" placeholder="First Name" className="w-full p-3 border border-gray-300 rounded" />
              <input type="email" placeholder="Email Address" className="w-full p-3 border border-gray-300 rounded" />
              <textarea placeholder="Brief Description of Your Case" className="w-full p-3 border border-gray-300 rounded h-32"></textarea>
              <button className="w-full bg-[#d4af37] text-[#001a33] font-bold p-4 rounded hover:bg-[#b8973b]">Submit Request</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
