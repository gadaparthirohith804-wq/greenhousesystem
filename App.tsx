import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Leaf,
  Droplets,
  Thermometer,
  Sun,
  Settings,
  Camera,
  Bell,
  Menu,
  X,
  Activity,
  LogOut,
  Globe,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { translations } from './translations'; // Added translations import
import Auth from './Auth';

// Types
interface SensorData {
  id: string;
  label: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

const LanguageDropdown: React.FC<{ 
  language: 'en' | 'hi' | 'te', 
  setLanguage: (lang: 'en' | 'hi' | 'te') => void 
}> = ({ language, setLanguage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
    { code: 'te', label: 'తెలుగు', flag: '🇮🇳' }
  ];

  const currentLang = languages.find(l => l.code === language) || languages[0];

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="glass-card"
        style={{
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          borderRadius: '12px',
          cursor: 'pointer',
          border: '1px solid var(--border)',
          background: 'rgba(255,255,255,0.05)',
          color: 'var(--text)',
          fontSize: '0.9rem',
          fontWeight: 500,
          transition: 'all 0.3s ease'
        }}
      >
        <Globe size={18} color="var(--primary-light)" />
        <span>{currentLang.label}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown size={16} color="var(--text-muted)" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay to close menu when clicking outside */}
            <div 
              style={{ position: 'fixed', inset: 0, zIndex: 999 }} 
              onClick={() => setIsOpen(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '160px',
                background: 'rgba(15, 20, 15, 0.95)',
                backdropFilter: 'blur(16px)',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                padding: '6px',
                zIndex: 1000,
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
              }}
            >
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code as any);
                    localStorage.setItem('pref_lang', lang.code);
                    setIsOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: language === lang.code ? 'rgba(76, 175, 80, 0.15)' : 'transparent',
                    color: language === lang.code ? 'var(--success)' : 'var(--text)',
                    fontSize: '0.85rem',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <span style={{ fontSize: '1.1rem' }}>{lang.flag}</span>
                  <span style={{ fontWeight: language === lang.code ? 600 : 400 }}>{lang.label}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const translateAlert = (msg: string, t: any) => {
  if (!msg) return msg;
  if (msg.includes("System running")) return t.systemReady;
  if (msg.includes("Soil moisture low")) {
    const zoneMatch = msg.match(/Zone [A-Z]/);
    const zoneStr = zoneMatch ? ` (${t.zone} ${zoneMatch[0].split(' ')[1] || ""})` : "";
    return `${t.soilMoistureLow}${zoneStr}`;
  }
  return msg;
};

const AnimatedVines: React.FC = () => {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 0,
      overflow: 'hidden',
      opacity: 0.2
    }}>
      {/* Left Vine */}
      <motion.svg
        viewBox="0 0 200 800"
        style={{
          position: 'absolute',
          left: -50,
          top: 0,
          height: '100%',
          width: '200px',
        }}
      >
        <motion.path
          d="M 50 0 Q 150 200 50 400 Q 150 600 50 800"
          fill="none"
          stroke="rgba(76, 175, 80, 0.1)"
          strokeWidth="4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        />
        {[100, 250, 450, 650].map((y, i) => (
          <motion.path
            key={`leaf-l-${i}`}
            d={`M ${100 + Math.sin(i) * 30} ${y} l 20 -20 q 10 10 0 20 z`}
            fill="rgba(76, 175, 80, 0.08)"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ delay: i * 0.5, duration: 2, repeat: Infinity, repeatType: "reverse" }}
          />
        ))}
      </motion.svg>

      {/* Right Vine */}
      <motion.svg
        viewBox="0 0 200 800"
        style={{
          position: 'absolute',
          right: -50,
          top: 0,
          height: '100%',
          width: '200px',
          transform: 'scaleX(-1)'
        }}
      >
        <motion.path
          d="M 50 0 Q 150 200 50 400 Q 150 600 50 800"
          fill="none"
          stroke="rgba(76, 175, 80, 0.1)"
          strokeWidth="4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 7, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: 1 }}
        />
        {[150, 350, 550, 750].map((y, i) => (
          <motion.path
            key={`leaf-r-${i}`}
            d={`M ${100 + Math.sin(i) * 30} ${y} l 20 -20 q 10 10 0 20 z`}
            fill="rgba(76, 175, 80, 0.08)"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ delay: i * 0.7, duration: 2, repeat: Infinity, repeatType: "reverse" }}
          />
        ))}
      </motion.svg>
    </div>
  );
};

const AtmosphericEffects: React.FC = () => {
  const leaves = Array.from({ length: 22 });
  const particles = Array.from({ length: 45 });

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 1,
      overflow: 'hidden'
    }}>
      <AnimatedVines />
      {leaves.map((_, i) => (
        <motion.div
          key={`leaf-${i}`}
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: -100,
            rotate: 0,
            opacity: 0
          }}
          animate={{
            y: window.innerHeight + 100,
            x: `calc(${Math.random() * 100}vw + ${Math.sin(i) * 150}px)`,
            rotate: 360,
            opacity: [0, 0.3, 0.3, 0]
          }}
          transition={{
            duration: 12 + Math.random() * 15,
            repeat: Infinity,
            delay: Math.random() * 20,
            ease: "linear"
          }}
          style={{
            position: 'absolute',
            color: 'rgba(76, 175, 80, 0.15)',
          }}
        >
          <Leaf size={28 + Math.random() * 32} />
        </motion.div>
      ))}

      {particles.map((_, i) => (
        <motion.div
          key={`particle-${i}`}
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: Math.random() * window.innerHeight,
            opacity: 0
          }}
          animate={{
            y: [null, Math.random() * window.innerHeight],
            x: [null, Math.random() * window.innerWidth],
            opacity: [0, 0.4, 0],
            scale: [0.6, 1.4, 0.6]
          }}
          transition={{
            duration: 6 + Math.random() * 8,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeInOut"
          }}
          style={{
            position: 'absolute',
            width: '5px',
            height: '5px',
            borderRadius: '50%',
            background: 'rgba(255, 235, 59, 0.2)',
            boxShadow: '0 0 12px rgba(255, 235, 59, 0.15)'
          }}
        />
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [sensorValues, setSensorValues] = useState({
    temp: 24.5,
    humidity: 65,
    soil: 42,
    light: 850
  });
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [lastReadAlertId, setLastReadAlertId] = useState<string | null>(localStorage.getItem('last_read_alert'));
  const [language, setLanguage] = useState<'en' | 'hi' | 'te'>( (localStorage.getItem('pref_lang') as any) || 'en');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const t = translations[language];

  // Dynamic Background Effect
  useEffect(() => {
    const themeColors = {
      en: { bg: '#0a0f0a', glow1: 'rgba(45, 90, 39, 0.2)', glow2: 'rgba(139, 195, 74, 0.1)' },
      hi: { bg: '#120d0a', glow1: 'rgba(216, 116, 33, 0.15)', glow2: 'rgba(255, 152, 0, 0.08)' },
      te: { bg: '#0a0d12', glow1: 'rgba(33, 150, 243, 0.15)', glow2: 'rgba(0, 188, 212, 0.08)' }
    };
    
    const colors = themeColors[language];
    document.body.style.backgroundColor = colors.bg;
    document.body.style.backgroundImage = `
      radial-gradient(circle at 20% 20%, ${colors.glow1} 0%, transparent 40%),
      radial-gradient(circle at 80% 80%, ${colors.glow2} 0%, transparent 40%)
    `;
    // Update theme-color meta tag for mobile browsers
    let metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) {
      metaTheme = document.createElement('meta');
      metaTheme.setAttribute('name', 'theme-color');
      document.head.appendChild(metaTheme);
    }
    metaTheme.setAttribute('content', colors.bg);
  }, [language]);

  // Deployment: Use the Render.com URL if available, otherwise fallback to local
  const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;


  useEffect(() => {
    if (isAuthenticated && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Removed unused 'timeTimer' and 'setCurrentTime' as they were not defined or used elsewhere.

    const triggerPushNotification = (alert: any) => {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(`GreenWatch Alert: ${alert.zone || 'System'}`, {
          body: alert.message,
        });
      }
    };

    const fetchWeatherData = async (lat: number, lon: number) => {
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,surface_pressure,cloud_cover&hourly=cloud_cover`);
        const data = await response.json();
        
        if (data && data.current) {
          const current = data.current;
          // Calculate light intensity based on cloud cover (approximate Lux)
          // Average clear sky Lux is around 10k-25k, cloudy is 1k-5k
          const cloudFactor = (100 - current.cloud_cover) / 100;
          const estimatedLux = Math.round(1000 + (cloudFactor * 24000));

          setSensorValues(prev => ({
            ...prev,
            temp: current.temperature_2m,
            humidity: current.relative_humidity_2m,
            light: estimatedLux,
            soil: prev.soil // Soil moisture is still simulated as it's local
          }));
        }
      } catch (err) {
        console.error("Error fetching weather data:", err);
      }
    };

    const fetchSensorData = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/sensors`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            const latest = data[0];
            setSensorValues(prev => ({
              ...prev,
              soil: latest.soil_moisture, // Prioritize real sensor for soil
              // We keep weather data for temp/humidity as requested
            }));
          }
        }
      } catch (err) {
        console.error("Error fetching sensor data:", err);
      }
    };

    const fetchAlerts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/alerts`);
        const data = await response.json();
        setAlerts(prev => {
          if (data && data.length > 0 && prev && prev.length > 0) {
            const latestNew = data[0];
            const latestOld = prev[0];
            if (new Date(latestNew.timestamp).getTime() > new Date(latestOld.timestamp).getTime()) {
              triggerPushNotification(latestNew);
            }
          }
          return data;
        });
      } catch (err) {
        console.error("Error fetching alerts:", err);
      }
    };

    // Get location and start fetching
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeatherData(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Default to a generic location if blocked (e.g., Delhi, India)
          fetchWeatherData(28.6139, 77.2090);
        }
      );
    } else {
      fetchWeatherData(28.6139, 77.2090);
    }

    const sensorTimer = setInterval(() => {
      fetchSensorData();
      // Update weather every 10 minutes to avoid hitting rate limits too hard
      if (new Date().getMinutes() % 10 === 0) {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(p => fetchWeatherData(p.coords.latitude, p.coords.longitude));
        }
      }
    }, 3000);

    const alertsTimer = setInterval(fetchAlerts, 10000);
    fetchSensorData();
    fetchAlerts();

    return () => {
      clearInterval(sensorTimer);
      clearInterval(alertsTimer);
    };
  }, []);

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: <LayoutDashboard size={20} /> },
    { id: 'monitoring', label: t.monitoring, icon: <Activity size={20} /> },
    { id: 'controls', label: t.controls, icon: <Settings size={20} /> },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const mainContent = () => {
    if (!isAuthenticated) {
      return <Auth onLogin={() => setIsAuthenticated(true)} />;
    }

    return (
      <div className="app-container" style={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{ width: isSidebarOpen ? 'var(--sidebar-width)' : '80px' }}
          className="glass-card"
          style={{
            margin: '16px',
            height: 'calc(100vh - 32px)',
            position: 'fixed',
            zIndex: 50,
            border: '1px solid var(--border)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              background: 'var(--primary)',
              padding: '8px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}>
              <Leaf size={24} fill="currentColor" />
            </div>
            {isSidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--success)' }}
              >
                GreenWatch
              </motion.span>
            )}
          </div>
          <nav style={{ flex: 1, padding: '12px' }}>
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  background: activeTab === item.id ? 'rgba(76, 175, 80, 0.15)' : 'transparent',
                  color: activeTab === item.id ? 'var(--success)' : 'var(--text-muted)',
                  marginBottom: '8px',
                  border: 'none',
                  textAlign: 'left'
                }}
              >
                {item.icon}
                {isSidebarOpen && <span>{item.label}</span>}
                {activeTab === item.id && isSidebarOpen && (
                  <motion.div
                    layoutId="active-indicator"
                    style={{ marginLeft: 'auto', width: '4px', height: '16px', background: 'var(--success)', borderRadius: '2px' }}
                  />
                )}
              </button>
            ))}
          </nav>
          <div style={{ padding: '24px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button
              onClick={() => {
                localStorage.removeItem('greenwatch_token');
                setIsAuthenticated(false);
              }}
              style={{
                background: 'transparent',
                color: 'var(--danger)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                textAlign: 'left'
              }}
            >
              <LogOut size={20} />
              {isSidebarOpen && <span>Logout</span>}
            </button>
            <button
              onClick={toggleSidebar}
              style={{
                background: 'transparent',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                textAlign: 'left'
              }}
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
              {isSidebarOpen && <span>Collapse</span>}
            </button>
          </div>
        </motion.aside>

        {/* Main Content */}
        <main style={{
          flex: 1,
          marginLeft: isSidebarOpen ? 'calc(var(--sidebar-width) + 32px)' : '112px',
          padding: '32px',
          transition: 'margin-left 0.3s ease'
        }}>
          {/* Header */}
          <header style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px'
          }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{t.dashboard}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {t.welcome}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '16px', position: 'relative', alignItems: 'center' }}>
              {activeTab === 'monitoring' && (
                <button
                  onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
                  className="glass-card hover-lift"
                  style={{
                    padding: '8px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    border: '1px solid var(--border)',
                    background: 'rgba(255,255,255,0.05)',
                    color: 'var(--text)',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    transition: 'all 0.3s ease'
                  }}
                >
                  <Camera size={18} color="var(--primary-light)" />
                  <span>{facingMode === 'user' ? t.backCamera : t.frontCamera}</span>
                </button>
              )}
              <LanguageDropdown language={language} setLanguage={setLanguage} />
              <button
                className="glass-card"
                style={{ 
                  padding: '10px', 
                  color: 'var(--text)', 
                  cursor: 'pointer', 
                  border: 'none',
                  position: 'relative'
                }}
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (alerts.length > 0) {
                    localStorage.setItem('last_read_alert', alerts[0].id || alerts[0].timestamp);
                    setLastReadAlertId(alerts[0].id || alerts[0].timestamp);
                  }
                }}
                title="Notifications"
              >
                <Bell size={20} />
                {alerts.length > 0 && (alerts[0].id || alerts[0].timestamp) !== lastReadAlertId && (
                  <span style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '8px',
                    height: '8px',
                    background: 'var(--danger)',
                    borderRadius: '50%',
                    border: '2px solid var(--card-bg)'
                  }} />
                )}
              </button>
              {/* Notification Dropdown */}
              <AnimatePresence>
                {isNotificationOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="glass-card"
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      width: '320px',
                      maxHeight: '400px',
                      marginTop: '12px',
                      zIndex: 100,
                      padding: '16px',
                      overflowY: 'auto',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ fontSize: '1rem', margin: 0 }}>{t.recentAlerts}</h3>
                      <button 
                        onClick={() => setIsNotificationOpen(false)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {alerts.length > 0 ? alerts.slice(0, 10).map((alert, i) => (
                        <div key={i} style={{ 
                          display: 'flex', 
                          gap: '12px', 
                          padding: '10px', 
                          borderRadius: '8px',
                          background: 'rgba(255,255,255,0.03)',
                          borderBottom: '1px solid var(--border)' 
                        }}>
                          <div style={{
                            padding: '6px',
                            borderRadius: '8px',
                            background: alert.type === 'danger' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Bell size={14} color={alert.type === 'danger' ? "var(--danger)" : "var(--success)"} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '0.85rem', margin: '0 0 4px 0', fontWeight: 500 }}>
                              {translateAlert(alert.message, t)}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                              {alert.zone === 'Global' ? t.global : `${t.zone} ${alert.zone.split(' ')[1] || alert.zone}`} • {new Date(alert.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      )) : (
                        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                          <Bell size={32} style={{ marginBottom: '8px', opacity: 0.2 }} />
                          <p style={{ fontSize: '0.9rem' }}>{t.noNotifications}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </header>
          {/* Content Area */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <DashboardView sensorValues={sensorValues} alerts={alerts} t={t} />}
              {activeTab === 'monitoring' && <LeafHealthView sensorValues={sensorValues} t={t} API_BASE_URL={API_BASE_URL} setAlerts={setAlerts} facingMode={facingMode} />}
              {activeTab === 'controls' && <ControlsView t={t} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <AtmosphericEffects />
      {mainContent()}
    </div>
  );
};

const DashboardView: React.FC<{ sensorValues: any, alerts: any[], t: any }> = ({ sensorValues, alerts, t }) => {
  const sensorData: SensorData[] = [
    { id: '1', label: t.temperature, value: sensorValues.temp, unit: '°C', icon: <Thermometer size={24} />, color: '#ff9800' },
    { id: '2', label: t.humidity, value: sensorValues.humidity, unit: '%', icon: <Droplets size={24} />, color: '#2196f3' },
    { id: '3', label: t.soilMoisture, value: sensorValues.soil, unit: '%', icon: <Droplets size={24} />, color: '#4caf50' },
    { id: '4', label: t.lightIntensity, value: sensorValues.light, unit: t.lux, icon: <Sun size={24} />, color: '#ffeb3b' },
  ];


  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
      {sensorData.map((sensor) => (
        <div key={sensor.id} className="glass-card" style={{ padding: '24px', position: 'relative' }}>
          {(sensor.label === t.temperature || sensor.label === t.humidity) && (
            <div style={{ 
              position: 'absolute', 
              top: '12px', 
              right: '12px', 
              fontSize: '0.65rem', 
              color: 'var(--success)', 
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              ● {t.liveWeather}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{
              color: sensor.color,
              background: `${sensor.color}20`,
              padding: '12px',
              borderRadius: '12px'
            }}>
              {sensor.icon}
            </div>
            <Activity size={16} color="var(--text-muted)" />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>{sensor.label}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 700 }}>{sensor.value}</span>
            <span style={{ color: 'var(--text-muted)' }}>{sensor.unit}</span>
          </div>
        </div>
      ))}

      {/* Chart Section */}
      <div className="glass-card" style={{ gridColumn: 'span 2', height: '350px', padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '24px' }}>{t.envTrends}</h3>
        <div style={{ flex: 1, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[
              { name: '00:00', temp: 22, humidity: 70 },
              { name: '04:00', temp: 20, humidity: 75 },
              { name: '08:00', temp: 23, humidity: 68 },
              { name: '12:00', temp: 26, humidity: 60 },
              { name: '16:00', temp: 25, humidity: 62 },
              { name: '20:00', temp: 23, humidity: 67 },
            ]}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff9800" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff9800" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2196f3" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2196f3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Area name={t.temperature} type="monotone" dataKey="temp" stroke="#ff9800" fillOpacity={1} fill="url(#colorTemp)" />
              <Area name={t.humidity} type="monotone" dataKey="humidity" stroke="#2196f3" fillOpacity={1} fill="url(#colorHum)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card" style={{ gridColumn: 'span 2', height: '300px', padding: '24px', overflowY: 'auto' }}>
        <h3 style={{ marginBottom: '16px' }}>{t.recentAlerts}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {alerts.length > 0 ? alerts.map((alert, i) => (
            <div key={i} style={{ display: 'flex', gap: '16px', padding: '12px', borderBottom: '1px solid var(--border)' }}>
              <Bell size={16} color={alert.type === 'warning' ? "var(--warning)" : alert.type === 'danger' ? "var(--danger)" : "var(--success)"} />
              <div>
                <p style={{ fontSize: '0.9rem' }}>{translateAlert(alert.message, t)}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {alert.zone === 'Global' ? t.global : `${t.zone} ${alert.zone.split(' ')[1] || alert.zone}`} • {new Date(alert.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          )) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>{t.noAlerts}</p>
          )}
        </div>
      </div>
    </div>
  );
};

const LeafHealthView = ({ sensorValues, t, API_BASE_URL, setAlerts, facingMode }: { 
  sensorValues: any, 
  t: any, 
  API_BASE_URL: string, 
  setAlerts: React.Dispatch<React.SetStateAction<any[]>>,
  facingMode: 'user' | 'environment'
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera(facingMode);
  }, [facingMode]);

  const startCamera = async (mode: 'user' | 'environment') => {
    // Stop current stream first
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const constraints = {
        video: {
          facingMode: { ideal: mode }, // Use ideal instead of exact for better compatibility
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      try {
        // Broadest fallback
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ 
          video: true 
        });
        setStream(fallbackStream);
        if (videoRef.current) videoRef.current.srcObject = fallbackStream;
      } catch (fallbackErr) {
        console.error("Camera fallback failed:", fallbackErr);
        setError(t.cameraDenied);
      }
    }
  };

  const triggerSevereAlert = async (status: string) => {
    if (status !== 'lateBlight') return;

    const alertMsg = {
      type: 'danger',
      message: t.lateBlightAlert,
      zone: 'Scanner'
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alertMsg)
      });

      if (response.ok) {
        const newAlert = await response.json();
        setAlerts(prev => [newAlert, ...prev]);
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(t.severeAlertTitle, { body: t.lateBlightAlert });
        }
      }
    } catch (err) {
      console.error("Error triggering severe alert:", err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => handleScan();
    reader.readAsDataURL(file);
  };

  const handleScan = () => {
    setIsScanning(true);
    setIsValidating(false);
    setScanResult(null);
    setError(null);

    // Phase 1: Analyzing/Scanning
    setTimeout(() => {
      setIsScanning(false);
      setIsValidating(true);

      // Phase 2: Object Validation (Simulating Leaf vs Non-Leaf)
      setTimeout(() => {
        setIsValidating(false);

        // 30% chance of "Non-Leaf" detection for demo purposes
        const isLeaf = Math.random() > 0.3;

        if (isLeaf) {
          const healthStatuses = [
            { 
              statusKey: 'healthy', 
              color: 'var(--success)', 
              adviceKey: 'healthyAdvice',
              pestKey: 'healthyPest',
              irrKey: 'healthyIrr',
              fertKey: 'healthyFert'
            },
            { 
              statusKey: 'earlyBlight', 
              color: 'var(--warning)', 
              adviceKey: 'earlyBlightAdvice',
              pestKey: 'earlyPest',
              irrKey: 'earlyIrr',
              fertKey: 'earlyFert'
            },
            { 
              statusKey: 'lateBlight', 
              color: 'var(--danger)', 
              adviceKey: 'lateBlightAdvice',
              pestKey: 'latePest',
              irrKey: 'lateIrr',
              fertKey: 'lateFert'
            }
          ];
          
          const selectedStatus = healthStatuses[Math.floor(Math.random() * healthStatuses.length)];
          const isHealthy = selectedStatus.statusKey === 'healthy';
          
          // Generate realistic metrics based on health
          const spots = isHealthy ? 0 : Math.floor(Math.random() * 8) + 1;
          const colors = isHealthy ? 
            ['#4CAF50 emerald', '#388E3C forest', '#2E7D32 deepGreen'] : 
            ['#8BC34A paleGreen', '#FDD835 yellowHue', '#795548 brownNecrosis'];
          const textures = isHealthy ? 
            ['waxySmooth', 'glossy', 'firm'] : 
            ['dryBrittle', 'wilted', 'spotty'];
          
          // Estimated Leaf Temp: Ambient - 1C (if healthy/transpiring) or +1C (if stressed/shut down)
          const ambientTemp = typeof sensorValues.temp === 'number' ? sensorValues.temp : 25;
          const leafTemp = isHealthy ? +(ambientTemp - 0.8).toFixed(1) : +(ambientTemp + 1.2).toFixed(1);

          setScanResult({
            ...selectedStatus,
            confidence: (Math.random() * 10 + 89).toFixed(1) + '%',
            details: {
              mainColor: colors[Math.floor(Math.random() * colors.length)],
              texture: textures[Math.floor(Math.random() * textures.length)],
              spotsDetected: spots,
              leafTemperature: leafTemp
            }
          });

          // Trigger severe alert if late blight
          if (selectedStatus.statusKey === 'lateBlight') {
            triggerSevereAlert('lateBlight');
          }
        } else {
          setError(t.nonLeafError);
        }
      }, 2000);
    }, 2000);
  };


  // Ensure stream is attached if component re-renders
  useEffect(() => {
    if (videoRef.current && stream && !videoRef.current.srcObject) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: '24px' }}>
      <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
        <div style={{
          width: '100%',
          aspectRatio: '4/3',
          background: 'rgba(0,0,0,0.5)',
          borderRadius: '12px',
          overflow: 'hidden',
          position: 'relative',
          marginBottom: '24px',
          border: '2px solid var(--border)'
        }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: stream ? 'block' : 'none'
            }}
          />

          {!stream && (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}>
              <Camera size={48} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
              <p style={{ color: 'var(--text-muted)' }}>{t.waitingCamera}</p>
            </div>
          )}


          {(isScanning || isValidating) && (
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: '100%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '2px',
                background: isValidating ? 'var(--warning)' : 'var(--success)',
                boxShadow: `0 0 15px ${isValidating ? 'var(--warning)' : 'var(--success)'}`,
                zIndex: 10
              }}
            />
          )}
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            className="btn-primary"
            style={{
              flex: 2,
              opacity: (isScanning || isValidating) ? 0.7 : 1,
              cursor: (isScanning || isValidating) ? 'not-allowed' : 'pointer'
            }}
            onClick={handleScan}
            disabled={isScanning || isValidating}
          >
            {isScanning ? t.scanning : isValidating ? t.validating : t.startScan}
          </button>
          <label className="glass-card" style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            cursor: 'pointer',
            padding: '0 12px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border)'
          }}>
            <Camera size={20} color="var(--primary-light)" />
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <Activity size={24} color={error ? "var(--danger)" : "var(--success)"} />
          <h3 style={{ margin: 0 }}>{t.diagnosticResults}</h3>
        </div>

        {error ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div style={{
              padding: '24px',
              borderRadius: '12px',
              background: 'rgba(244, 67, 54, 0.1)',
              border: '1px solid var(--danger)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <X size={48} color="var(--danger)" />
              <p style={{ color: 'var(--text)', fontWeight: 500 }}>{error}</p>
            </div>
          </motion.div>
        ) : scanResult ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1 }}>
            <div style={{
              padding: '20px',
              borderRadius: '12px',
              background: `${scanResult.color}15`,
              border: `1px solid ${scanResult.color}`,
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ color: scanResult.color, margin: 0, fontSize: '1.2rem' }}>{t[scanResult.statusKey]}</h4>
                <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{scanResult.confidence} {t.match}</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>{t.color}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: scanResult.details.mainColor.split(' ')[0] }} />
                  <span style={{ fontSize: '0.85rem' }}>{t[scanResult.details.mainColor.split(' ')[1]]}</span>
                </div>
              </div>
              <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>{t.texture}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem' }}>{t[scanResult.details.texture]}</span>
                </div>
              </div>
              <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>{t.spots}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: scanResult.details.spotsDetected > 0 ? 'var(--warning)' : 'inherit' }}>
                    {scanResult.details.spotsDetected} {t.count}
                  </span>
                </div>
              </div>
              <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>{t.leafTemp}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Thermometer size={14} color="var(--primary)" />
                  <span style={{ fontSize: '0.85rem' }}>{scanResult.details.leafTemperature}°C</span>
                </div>
              </div>
            </div>

            {/* Treatment Recommendations */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <Activity size={16} color="var(--warning)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t.pesticide}</span>
                </div>
                <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--text-muted)' }}>{t[scanResult.pestKey]}</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <Droplets size={16} color="var(--primary-light)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t.irrigationAdvice}</span>
                </div>
                <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--text-muted)' }}>{t[scanResult.irrKey]}</p>
              </div>

              <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <Sun size={16} color="#ffeb3b" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t.fertilizerSugg}</span>
                </div>
                <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--text-muted)' }}>{t[scanResult.fertKey]}</p>
              </div>
            </div>

            <h5 style={{ marginBottom: '8px', fontSize: '0.9rem' }}>{t.scientificAdvice}:</h5>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', margin: 0 }}>
              {t[scanResult.adviceKey]}
            </p>
          </motion.div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 0.5 }}>
            <Camera size={48} style={{ marginBottom: '16px' }} />
            <p style={{ fontSize: '0.9rem' }}>{t.captureImage}</p>
          </div>
        )}
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h3 style={{ margin: 0 }}>{t.diseaseLibrary}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>{t.libraryDesc}</p>
            </div>
            <Activity size={24} color="var(--primary-light)" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {[
              { key: 'healthy', color: '#4CAF50', img: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?q=80&w=400&h=300&fit=crop' },
              { key: 'earlyBlight', color: '#FF9800', img: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?q=80&w=400&h=300&fit=crop' },
              { key: 'lateBlight', color: '#F44336', img: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a4e?q=80&w=400&h=300&fit=crop' }
            ].map((item) => (
              <div key={item.key} className="glass-card" style={{ overflow: 'hidden', padding: 0, border: `1px solid ${item.color}30` }}>
                <img src={item.img} alt={t[item.key]} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600, color: item.color }}>{t[item.key]}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{t[item.key + 'Advice']}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ControlsView = ({ t }: { t: any }) => {
  const [controls, setControls] = useState([
    { id: 'irrigation', name: t.irrigation, active: true, mode: t.auto },
    { id: 'ventilation', name: t.ventilation, active: false, mode: t.manual },
    { id: 'lighting', name: t.uvLighting, active: true, mode: t.scheduled },
    { id: 'nutrients', name: t.nutrientMix, active: false, mode: t.manual }
  ]);

  const toggleControl = (id: string) => {
    setControls(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  return (
    <div className="glass-card" style={{ padding: '32px' }}>
      <h3 style={{ marginBottom: '24px' }}>{t.automatedSystem}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        {controls.map(control => (
          <div key={control.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 500 }}>{control.name}</span>
              <button
                onClick={() => toggleControl(control.id)}
                style={{
                  width: '44px',
                  height: '24px',
                  background: control.active ? 'var(--success)' : 'var(--border)',
                  borderRadius: '12px',
                  position: 'relative',
                  padding: '2px'
                }}
              >
                <motion.div
                  animate={{ x: control.active ? 20 : 0 }}
                  style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%' }}
                />
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{t.mode}: {control.mode}</span>
              <span style={{ color: control.active ? 'var(--success)' : 'var(--text-muted)' }}>
                {control.active ? t.activeOffline : t.standby}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
