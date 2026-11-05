import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Building2, ArrowRight, UserPlus } from 'lucide-react';

const Register = () => {
  return (
    <div className="container" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
      <div className="slide-up" style={{ maxWidth: '600px', width: '100%', textAlign: 'center' }}>
        
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ 
            display: 'inline-flex', background: 'rgba(232, 84, 78, 0.08)', 
            borderRadius: '20px', padding: '1.2rem', marginBottom: '1.5rem',
            border: '1px solid rgba(232, 84, 78, 0.12)'
          }}>
            <UserPlus size={40} className="text-gradient" />
          </div>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '0.8rem', fontWeight: 800 }}>
            Join <span className="text-gradient">GiveHope</span>
          </h2>
          <p className="card-desc" style={{ fontSize: '1.1rem', maxWidth: '450px', margin: '0 auto' }}>
            Choose how you'd like to contribute to our community and start making an impact.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
          
          {/* Donor Registration Card */}
          <Link to="/donor-register" style={{ textDecoration: 'none' }}>
            <div className="glass" style={{
              padding: '3rem 2rem', borderRadius: '24px', cursor: 'pointer',
              border: '1px solid rgba(232, 84, 78, 0.15)', textAlign: 'center',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              position: 'relative', overflow: 'hidden', background: 'rgba(255, 255, 255, 0.03)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(232, 84, 78, 0.4)';
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(232, 84, 78, 0.15)';
              e.currentTarget.querySelector('.icon-bg').style.transform = 'scale(1.1) rotate(5deg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(232, 84, 78, 0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.querySelector('.icon-bg').style.transform = 'scale(1) rotate(0deg)';
            }}
            >
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
                background: 'linear-gradient(90deg, #E8544E, #F59E0B)'
              }} />
              <div className="icon-bg" style={{ 
                display: 'inline-flex', background: 'rgba(232, 84, 78, 0.08)', 
                borderRadius: '20px', padding: '1.25rem', marginBottom: '1.5rem',
                border: '1px solid rgba(232, 84, 78, 0.12)',
                transition: 'transform 0.4s ease'
              }}>
                <Heart size={40} style={{ color: '#E8544E' }} fill="rgba(232, 84, 78, 0.1)" />
              </div>
              <h3 style={{ color: 'var(--text)', fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>As a Donor</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Share meals, medicine, or resources with those who need them most.
              </p>
              <span style={{ 
                color: '#E8544E', fontWeight: 700, fontSize: '1rem', 
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem' 
              }}>
                Register Now <ArrowRight size={18} />
              </span>
            </div>
          </Link>

          {/* NGO Registration Card */}
          <Link to="/ngo-register" style={{ textDecoration: 'none' }}>
            <div className="glass" style={{
              padding: '3rem 2rem', borderRadius: '24px', cursor: 'pointer',
              border: '1px solid rgba(45, 212, 191, 0.15)', textAlign: 'center',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              position: 'relative', overflow: 'hidden', background: 'rgba(255, 255, 255, 0.03)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(45, 212, 191, 0.4)';
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(45, 212, 191, 0.15)';
              e.currentTarget.querySelector('.icon-bg').style.transform = 'scale(1.1) rotate(-5deg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(45, 212, 191, 0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.querySelector('.icon-bg').style.transform = 'scale(1) rotate(0deg)';
            }}
            >
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
                background: 'linear-gradient(90deg, #2DD4BF, #06B6D4)'
              }} />
              <div className="icon-bg" style={{ 
                display: 'inline-flex', background: 'rgba(45, 212, 191, 0.12)', 
                borderRadius: '20px', padding: '1.25rem', marginBottom: '1.5rem',
                border: '1px solid rgba(45, 212, 191, 0.15)',
                transition: 'transform 0.4s ease'
              }}>
                <Building2 size={40} style={{ color: '#2DD4BF' }} />
              </div>
              <h3 style={{ color: 'var(--text)', fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>As an NGO</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Partner with us to claim and distribute essential donations effectively.
              </p>
              <span style={{ 
                color: '#2DD4BF', fontWeight: 700, fontSize: '1rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem' 
              }}>
                Register Now <ArrowRight size={18} />
              </span>
            </div>
          </Link>

        </div>

        <p style={{ marginTop: '3rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--primary)' }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
