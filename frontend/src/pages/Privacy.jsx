import React from 'react';
import { Helmet } from 'react-helmet-async';

const Privacy = () => {
  return (
    <main className="container py-12" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Helmet>
        <title>Privacy Policy | GiveHope</title>
      </Helmet>
      <div className="glass rounded-3xl p-8 border border-slate-200 shadow-sm slide-up">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">Privacy Policy</h1>
        <p className="text-slate-600 mb-4">Last updated: {new Date().toLocaleDateString()}</p>
        <div className="space-y-4 text-slate-600">
          <p>At GiveHope, we take your privacy seriously. We collect minimal personal information necessary to connect donors with verified NGOs securely.</p>
          <p>Your payment details and contact information are encrypted and never sold to third parties.</p>
        </div>
      </div>
    </main>
  );
};

export default Privacy;
