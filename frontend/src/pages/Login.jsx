import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Building2, ArrowRight } from 'lucide-react';

const Login = () => {
  return (
    <div className="container" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="slide-up" style={{ maxWidth: '560px', width: '100%', textAlign: 'center' }}>
        
        <h2 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>
          Choose Your <span className="text-gradient">Portal</span>
        </h2>
        <p className="card-desc" style={{ marginBottom: '2.5rem', fontSize: '1.05rem' }}>
          Select how you'd like to sign in to GiveHope
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          
          {/* Donor Card */}
          <Link to="/donor-login" style={{ textDecoration: 'none' }}>
            <div className="glass" style={{
              padding: '2.5rem 2rem', borderRadius: '20px', cursor: 'pointer',
              border: '1px solid rgba(232, 84, 78, 0.15)', textAlign: 'center',
              transition: 'all 0.3s ease',
              position: 'relative', overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(232, 84, 78, 0.4)';
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(232, 84, 78, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(232, 84, 78, 0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                background: 'linear-gradient(90deg, #E8544E, #F59E0B)'
              }} />
              <div style={{ 
                display: 'inline-flex', background: 'rgba(232, 84, 78, 0.08)', 
                borderRadius: '16px', padding: '1rem', marginBottom: '1.2rem',
                border: '1px solid rgba(232, 84, 78, 0.12)'
              }}>
                <Heart size={36} style={{ color: '#E8544E' }} />
              </div>
              <h3 style={{ color: 'var(--text)', fontSize: '1.3rem', marginBottom: '0.5rem' }}>Donor</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.2rem', lineHeight: 1.5 }}>
                Sign in to donated food, medicine, or clothing
              </p>
              <span style={{ 
                color: '#E8544E', fontWeight: 600, fontSize: '0.9rem', 
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem' 
              }}>
                Continue <ArrowRight size={16} />
              </span>
            </div>
          </Link>

          {/* NGO Card */}
          <Link to="/ngo-login" style={{ textDecoration: 'none' }}>
            <div className="glass" style={{
              padding: '2.5rem 2rem', borderRadius: '20px', cursor: 'pointer',
              border: '1px solid rgba(45, 212, 191, 0.15)', textAlign: 'center',
              transition: 'all 0.3s ease',
              position: 'relative', overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(45, 212, 191, 0.4)';
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(45, 212, 191, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(45, 212, 191, 0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                background: 'linear-gradient(90deg, #2DD4BF, #06B6D4)'
              }} />
              <div style={{ 
                display: 'inline-flex', background: 'rgba(45, 212, 191, 0.12)', 
                borderRadius: '16px', padding: '1rem', marginBottom: '1.2rem',
                border: '1px solid rgba(45, 212, 191, 0.15)'
              }}>
                <Building2 size={36} style={{ color: '#2DD4BF' }} />
              </div>
              <h3 style={{ color: 'var(--text)', fontSize: '1.3rem', marginBottom: '0.5rem' }}>NGO</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.2rem', lineHeight: 1.5 }}>
                Sign in to claim and collect donations
              </p>
              <span style={{ 
                color: '#2DD4BF', fontWeight: 600, fontSize: '0.9rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem' 
              }}>
                Continue <ArrowRight size={16} />
              </span>
            </div>
          </Link>

        </div>

        <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register">Sign up here</Link>
        </p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Forgot your password? <Link to="/forgot-password">Reset it here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
