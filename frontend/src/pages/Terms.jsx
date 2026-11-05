import React from 'react';
import { Helmet } from 'react-helmet-async';

const Terms = () => {
  return (
    <main className="container py-12" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Helmet>
        <title>Terms & Conditions | GiveHope</title>
      </Helmet>
      <div className="glass rounded-3xl p-8 border border-slate-200 shadow-sm slide-up">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">Terms & Conditions</h1>
        <p className="text-slate-600 mb-4">Last updated: {new Date().toLocaleDateString()}</p>
        <div className="space-y-4 text-slate-600">
          <p>By using the GiveHope platform, you agree to our community guidelines.</p>
          <p>All physical and financial donations are final. GiveHope connects donors directly to verified NGOs and is not responsible for the end-use of goods, although strict verification policies are in place to ensure maximum transparency.</p>
        </div>
      </div>
    </main>
  );
};

export default Terms;
