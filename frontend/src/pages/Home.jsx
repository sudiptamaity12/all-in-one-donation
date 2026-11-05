import React, { useState, useEffect } from 'react';
import { ArrowRight, Activity, Globe, HeartHandshake, UtensilsCrossed, PawPrint, Pill, Shirt, Banknote, Droplets } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import VerifiedBadge from '../components/VerifiedBadge';

import foodImg from '../assets/food.png';
import animalFoodImg from '../assets/animal_food.png';
import medicineImg from '../assets/medicine.png';
import clothesImg from '../assets/clothes.png';
import moneyImg from '../assets/money.png';
import bloodImg from '../assets/blood.png';
import educationImg from '../assets/education.png';
import api from '../services/api';

const categories = [
  { key: 'FOOD', name: 'Food', desc: 'Share surplus meals with those in need', path: '/donate/food', image: foodImg, icon: UtensilsCrossed, color: '#E8544E' },
  { key: 'ANIMAL_FOOD', name: 'Animal Food', desc: 'Feed stray and shelter animals', path: '/donate/animal-food', image: animalFoodImg, icon: PawPrint, color: '#D97706' },
  { key: 'MEDICINE', name: 'Medicine', desc: 'Donate unused medicines safely', path: '/donate/medicine', image: medicineImg, icon: Pill, color: '#0D9488' },
  { key: 'CLOTHES', name: 'Clothes', desc: 'Warm someone with your kindness', path: '/donate/clothes', image: clothesImg, icon: Shirt, color: '#7C3AED' },
  { key: 'MONEY', name: 'Money', desc: 'Fund causes that create change', path: '/donate/money', image: moneyImg, icon: Banknote, color: '#059669' },
  { key: 'BLOOD', name: 'Blood', desc: 'One donation saves three lives', path: '/donate/blood', image: bloodImg, icon: Droplets, color: '#DC2626' },
  { key: 'EDUCATION', name: 'Education', desc: 'Empower students with books and stationery', path: '/donate/education', image: educationImg, icon: Globe, color: '#2563EB' },
];

const Home = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('user_role');
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      // Slight delay ensures the DOM is ready if it's the initial load
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.hash]);

  useEffect(() => {
    api.get('/campaigns/')
      .then(res => {
        const campaignData = Array.isArray(res.data) ? res.data : res.data?.results || [];
        setCampaigns(campaignData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <h1 className="slide-up">
          Empowering Generosity, <span className="text-gradient">Transforming Lives.</span>
        </h1>
        <p className="slide-up fade-in" style={{ animationDelay: '0.2s' }}>
          Welcome to GiveHope, the all-in-one platform for connecting donors with impactful campaigns worldwide.
        </p>
        <div className="hero-actions slide-up fade-in" style={{ animationDelay: '0.4s' }}>
          <a href="#categories" className="btn btn-primary">
            Explore Categories <ArrowRight size={20} style={{ marginLeft: '8px' }} />
          </a>
          <Link to="/register" className="btn btn-secondary">
            Start Donating
          </Link>
        </div>
      </section>

      {/* Donation Category Grid */}
      {role !== 'ngo' && (
        <section className="container" id="categories" style={{ paddingBottom: '4rem' }}>
          <h2 className="section-title fade-in" style={{ marginBottom: '0.5rem' }}>
            What Would You Like to <span className="text-gradient">Donate?</span>
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '2.5rem' }}>
            Choose a category to browse or post donations
          </p>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '1.5rem' 
          }}>
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link 
                to={cat.path} 
                key={cat.key}
                className="fade-in"
                style={{ 
                  textDecoration: 'none', animationDelay: `${0.08 * idx}s`,
                  borderRadius: '18px', overflow: 'hidden', position: 'relative',
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                  display: 'flex', flexDirection: 'column',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = `0 12px 35px ${cat.color}15`;
                  e.currentTarget.style.borderColor = `${cat.color}35`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                {/* Category Image */}
                <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
                  <img 
                    src={cat.image} 
                    alt={cat.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  />
                  {/* Gradient overlay */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60px', background: 'linear-gradient(transparent, rgba(0,0,0,0.2))' }}></div>
                </div>

                {/* Category Info */}
                <div style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
                    background: `${cat.color}10`, border: `1px solid ${cat.color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: cat.color,
                  }}>
                    <Icon size={22} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.15rem' }}>{cat.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{cat.desc}</p>
                  </div>
                  <ArrowRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      )}

      {/* How It Works */}
      <section className="container" style={{ padding: '4rem 0 6rem', textAlign: 'center' }}>
        <h2 className="section-title">How It Works</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          <div className="card glass fade-in" style={{ padding: '2rem', alignItems: 'center', textAlign: 'center' }}>
            <HeartHandshake size={48} className="text-gradient" style={{ marginBottom: '1rem' }} />
            <h3>Discover Causes</h3>
            <p className="card-desc">Find verified NGOs and campaigns that align with your values.</p>
          </div>
          <div className="card glass fade-in" style={{ animationDelay: '0.2s', padding: '2rem', alignItems: 'center', textAlign: 'center' }}>
            <Globe size={48} className="text-gradient" style={{ marginBottom: '1rem' }} />
            <h3>Make an Impact</h3>
            <p className="card-desc">Donate securely and track exactly where your contribution goes.</p>
          </div>
          <div className="card glass fade-in" style={{ animationDelay: '0.4s', padding: '2rem', alignItems: 'center', textAlign: 'center' }}>
            <Activity size={48} className="text-gradient" style={{ marginBottom: '1rem' }} />
            <h3>Track Progress</h3>
            <p className="card-desc">Get regular updates from organizers on the project's success.</p>
          </div>
        </div>
      </section>

      {/* Featured Campaigns */}
      <section className="container" id="campaigns" style={{ paddingBottom: '4rem' }}>
        <h2 className="section-title fade-in glass" style={{ display: 'inline-block', padding: '0.5rem 2rem', borderRadius: '100px' }}>
          Featured Campaigns
        </h2>
        {loading ? (
          <div className="glass fade-in" style={{ padding: '3rem', textAlign: 'center', borderRadius: '16px', border: '1px dashed var(--border)' }}>
             <p style={{ color: 'var(--text-muted)' }}>Loading campaigns...</p>
          </div>
        ) : campaigns.length > 0 ? (
          <div className="grid">
            {campaigns.map((camp, idx) => {
              const percentage = Math.min(((camp?.raised_amount || 0) / (camp?.goal_amount || 1)) * 100, 100);
              return (
                <div className="card fade-in" key={camp?.id || idx} style={{ animationDelay: `${0.1 * idx}s` }}>
                  <div className="card-img" style={{ backgroundImage: `url(${camp?.image_url || 'https://images.unsplash.com/photo-1593113565694-c708fa8bf2d1?auto=format&fit=crop&q=80&w=800'})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                  <div className="card-content">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <h3 className="card-title" style={{ margin: 0 }}>{camp?.title}</h3>
                      {camp?.ngo_details?.ngo_status === 'VERIFIED' && (
                        <VerifiedBadge size={14} />
                      )}
                    </div>
                    {camp?.ngo_details && (
                       <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                         By <strong>{camp.ngo_details.organization_name || camp.ngo_details.username}</strong>
                       </p>
                    )}
                    <p className="card-desc">{(camp?.description || '').substring(0, 100)}...</p>
                    
                    <div className="progress-bar-container">
                      <div className="progress-bar" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <div className="campaign-stats">
                      <span><strong>${camp?.raised_amount || 0}</strong> raised</span>
                      <span>Goal: ${camp?.goal_amount || 0}</span>
                    </div>
                    
                    <button className="btn btn-primary" style={{ width: '100%' }}>Donate Now</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass fade-in" style={{ padding: '3rem', textAlign: 'center', borderRadius: '16px', border: '1px dashed var(--border)' }}>
             <p style={{ color: 'var(--text-muted)' }}>No featured campaigns at the moment. Check back soon!</p>
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;
