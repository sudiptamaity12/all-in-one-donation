import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Twitter, Facebook, Instagram, Linkedin, ArrowRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: About */}
          <div className="footer-col">
            <div className="footer-logo">
              <Heart size={24} color="#E8544E" fill="#E8544E" />
              <span className="text-gradient">GiveHope</span>
            </div>
            <p className="footer-about">
              Bridging the gap between surplus and scarcity. We connect donors with verified NGOs to ensure every contribution makes a real difference.
            </p>
            <div className="social-links">
              <a href="#" className="social-icon"><Twitter size={18} /></a>
              <a href="#" className="social-icon"><Facebook size={18} /></a>
              <a href="#" className="social-icon"><Instagram size={18} /></a>
              <a href="#" className="social-icon"><Linkedin size={18} /></a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col">
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/"><ArrowRight size={14} /> Home</Link></li>
              <li><a href="/#categories"><ArrowRight size={14} /> Categories</a></li>
              <li><a href="/#campaigns"><ArrowRight size={14} /> Impact</a></li>
              <li><Link to="/about"><ArrowRight size={14} /> About Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Support */}
          <div className="footer-col">
            <h4 className="footer-title">Categories</h4>
            <ul className="footer-links">
              <li><Link to="/donate/food"><ArrowRight size={14} /> Food Donation</Link></li>
              <li><Link to="/donate/medicine"><ArrowRight size={14} /> Medicine</Link></li>
              <li><Link to="/donate/clothes"><ArrowRight size={14} /> Clothing</Link></li>
              <li><Link to="/donate/money"><ArrowRight size={14} /> Financial Aid</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="footer-col">
            <h4 className="footer-title">Contact Us</h4>
            <div className="contact-info">
              <div className="contact-item">
                <Mail size={16} className="text-primary" />
                <span>sudiptamaity646@gmail.com</span>
              </div>
              <div className="contact-item">
                <Phone size={16} className="text-primary" />
                <span>+91 7872883408</span>
              </div>
              <div className="contact-item">
                <MapPin size={16} className="text-primary" />
                <span>Kolkata,West Bengal,India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} GiveHope Ecosystem. All rights reserved.</p>
          <div className="footer-legal">
            <Link to="/privacy">Privacy Policy</Link>
            <span className="dot"></span>
            <Link to="/terms">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
