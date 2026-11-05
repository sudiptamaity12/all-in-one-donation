import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, HeartHandshake, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const NGOSupport = () => {
  return (
    <main className="container py-12" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Helmet>
        <title>NGO Support | GiveHope</title>
      </Helmet>

      <div className="glass rounded-3xl p-8 md:p-12 border border-slate-200 shadow-sm slide-up">
        <div className="text-center mb-10">
          <HeartHandshake size={48} className="text-amber-500 mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            NGO Partner <span className="text-amber-500">Support</span>
          </h1>
          <p className="text-slate-500 mt-2">Everything you need to succeed as a verified GiveHope partner.</p>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-4 items-start">
            <ShieldCheck size={28} className="text-emerald-500 shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Getting Verified</h3>
              <p className="text-slate-600 mb-3 text-sm leading-relaxed">
                To claim donations and launch campaigns, your NGO must complete our strict verification process. You will need to provide your registration documents, PAN, and authorized personnel details.
              </p>
              <Link to="/register" className="text-emerald-600 font-semibold text-sm hover:underline flex items-center gap-1">
                <CheckCircle size={14} /> Start Verification Process
              </Link>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex gap-4 items-start">
            <HeartHandshake size={28} className="text-blue-500 shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Platform Guidelines</h3>
              <ul className="text-sm text-slate-600 space-y-2 list-disc pl-4">
                <li>Always update the status of claimed items immediately upon delivery.</li>
                <li>Maintain transparency in financial campaigns by providing regular updates.</li>
                <li>Ensure all uploaded documents are clear and legible.</li>
                <li>Respond promptly to donor inquiries or admin requests.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 text-center border-t border-slate-200 pt-8">
          <h3 className="font-bold text-slate-800 mb-2">Need direct assistance?</h3>
          <p className="text-slate-600 text-sm mb-4">Our NGO support team is available 24/7 to help you resolve technical or verification issues.</p>
          <a href="mailto:ngo-support@givehope.com" className="btn btn-secondary inline-flex">Contact NGO Support</a>
        </div>
      </div>
    </main>
  );
};

export default NGOSupport;
