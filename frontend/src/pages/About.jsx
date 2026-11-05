import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Heart, Globe, Users, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <main className="container py-12" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Helmet>
        <title>About Us | GiveHope</title>
      </Helmet>

      <div className="glass rounded-3xl p-8 md:p-12 border border-slate-200 shadow-sm text-center slide-up">
        <Heart size={48} className="text-red-500 mx-auto mb-6" />
        <h1 className="text-4xl font-extrabold text-slate-800 mb-6 tracking-tight">
          About <span className="text-red-500">GiveHope</span>
        </h1>
        
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          GiveHope is a modern donation platform connecting generous donors with verified NGOs to share surplus food, medicine, clothing, and financial aid. Our mission is to bridge the gap between abundance and scarcity, creating a sustainable ecosystem of giving.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <Globe size={32} className="text-blue-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 mb-2">Global Impact</h3>
            <p className="text-sm text-slate-500">Connecting resources to causes worldwide.</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <ShieldCheck size={32} className="text-emerald-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 mb-2">Verified NGOs</h3>
            <p className="text-sm text-slate-500">Every partner organization is strictly vetted.</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <Users size={32} className="text-amber-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 mb-2">Community</h3>
            <p className="text-sm text-slate-500">A growing network of passionate changemakers.</p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Frequently Asked Questions</h2>
          <div className="text-left space-y-4 max-w-2xl mx-auto">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-700">How do I know my donation is secure?</h4>
              <p className="text-sm text-slate-500 mt-1">We work exclusively with verified NGOs and provide tracking for all physical and financial donations.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-700">Can I donate anonymously?</h4>
              <p className="text-sm text-slate-500 mt-1">Yes, you can choose to keep your identity private during the donation process.</p>
            </div>
          </div>
        </div>

        <div className="pt-10 mt-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Contact Us</h2>
          <p className="text-slate-600 mb-6">Have questions or want to partner with us?</p>
          <a href="mailto:support@givehope.com" className="btn btn-primary inline-flex items-center justify-center">
            Email Support
          </a>
        </div>
      </div>
    </main>
  );
};

export default About;
