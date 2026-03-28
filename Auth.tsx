import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Leaf, AlertCircle, ArrowRight, Key, ArrowLeft } from 'lucide-react';
import VideoBackground from './VideoBackground';

interface AuthProps {
    onLogin: () => void;
}

type AuthStep = 'auth' | 'verify' | 'forgot' | 'reset';

const API_BASE_URL = `http://${window.location.hostname}:5000/api`;

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState<AuthStep>('auth');
    const [loading, setLoading] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otp, setOtp] = useState('');

    // Error State
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [resendTimer, setResendTimer] = useState(0);

    React.useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (step === 'auth') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email) {
                newErrors.email = "Email is required";
            } else if (!emailRegex.test(email)) {
                newErrors.email = "Please enter a valid email address";
            }

            if (!password) {
                newErrors.password = "Password is required";
            } else if (password.length < 6) {
                newErrors.password = "Password must be at least 6 characters";
            }

            if (!isLogin) {
                if (!name.trim()) {
                    newErrors.name = "Full name is required";
                }
                if (password !== confirmPassword) {
                    newErrors.confirmPassword = "Passwords do not match";
                }
            }
        } else if (step === 'verify') {
            if (!otp || otp.length !== 6) {
                newErrors.otp = "Please enter a valid 6-digit OTP";
            }
        } else if (step === 'reset') {
            if (!otp || otp.length !== 6) {
                newErrors.otp = "Please enter a valid 6-digit OTP";
            }
            if (!password || password.length < 6) {
                newErrors.password = "Password must be at least 6 characters";
            }
            if (password !== confirmPassword) {
                newErrors.confirmPassword = "Passwords do not match";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        if (!validate()) return;

        setLoading(true);
        try {
            if (step === 'auth') {
                if (isLogin) {
                    const response = await fetch(`${API_BASE_URL}/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password })
                    });
                    const data = await response.json();
                    if (response.ok) {
                        localStorage.setItem('greenwatch_token', data.token);
                        onLogin();
                    } else if (response.status === 403) {
                        setStep('verify');
                        setMessage('Account not verified. Please enter OTP sent to your mail.');
                    } else {
                        setErrors({ email: data.message || 'Login failed' });
                    }
                } else {
                    const response = await fetch(`${API_BASE_URL}/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, password })
                    });
                    const data = await response.json();
                    if (response.ok) {
                        setStep('verify');
                        setMessage('OTP sent to your email!');
                    } else {
                        setErrors({ email: data.message || 'Registration failed' });
                    }
                }
            } else if (step === 'verify') {
                const response = await fetch(`${API_BASE_URL}/verify-otp`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, otp })
                });
                const data = await response.json();
                if (response.ok) {
                    localStorage.setItem('greenwatch_token', data.token);
                    setMessage('Verification successful! Logging you in...');
                    setTimeout(() => {
                        onLogin();
                    }, 1500);
                } else {
                    setErrors({ otp: data.message || 'Invalid or expired OTP' });
                    setOtp(''); // Clear failed OTP
                }
            } else if (step === 'forgot') {
                const response = await fetch(`${API_BASE_URL}/forgot-password`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                const data = await response.json();
                if (response.ok) {
                    setStep('reset');
                    setMessage('OTP sent for password reset.');
                } else {
                    setErrors({ email: data.message || 'Failed to send OTP' });
                }
            } else if (step === 'reset') {
                const response = await fetch(`${API_BASE_URL}/reset-password`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, otp, newPassword: password })
                });
                const data = await response.json();
                if (response.ok) {
                    setMessage('Password reset successfully! Please login.');
                    setStep('auth');
                    setIsLogin(true);
                } else {
                    setErrors({ otp: data.message || 'Reset failed' });
                }
            }
        } catch (err) {
            setMessage('Network error. Please make sure the server is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendTimer > 0) return;
        setLoading(true);
        setMessage('');
        try {
            const response = await fetch(`${API_BASE_URL}/resend-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            if (response.ok) {
                setMessage('Verification code resent successfully!');
                setResendTimer(60);
            } else {
                setErrors({ otp: data.message || 'Resend failed' });
            }
        } catch (err) {
            setMessage('Network error. Failed to resend OTP.');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setErrors({});
        setMessage('');
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    };

    const renderAuthFields = () => (
        <>
            <AnimatePresence mode="popLayout">
                {!isLogin && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="input-group"
                    >
                        <label style={labelStyle}>Full Name</label>
                        <div style={inputContainerStyle(!!errors.name)}>
                            <User size={18} color="var(--text-muted)" style={iconStyle} />
                            <input type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} style={inputFieldStyle} />
                        </div>
                        {errors.name && <ErrorMsg msg={errors.name} />}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="input-group">
                <label style={labelStyle}>Email Address</label>
                <div style={inputContainerStyle(!!errors.email)}>
                    <Mail size={18} color="var(--text-muted)" style={iconStyle} />
                    <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputFieldStyle} />
                </div>
                {errors.email && <ErrorMsg msg={errors.email} />}
            </div>

            <div className="input-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={labelStyle}>Password</label>
                    {isLogin && (
                        <button type="button" onClick={() => setStep('forgot')} style={{ background: 'none', border: 'none', fontSize: '0.8rem', color: 'var(--success)', cursor: 'pointer' }}>
                            Forgot password?
                        </button>
                    )}
                </div>
                <div style={inputContainerStyle(!!errors.password)}>
                    <Lock size={18} color="var(--text-muted)" style={iconStyle} />
                    <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={inputFieldStyle} />
                </div>
                {errors.password && <ErrorMsg msg={errors.password} />}
            </div>

            <AnimatePresence mode="popLayout">
                {!isLogin && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        className="input-group"
                    >
                        <label style={labelStyle}>Confirm Password</label>
                        <div style={inputContainerStyle(!!errors.confirmPassword)}>
                            <Lock size={18} color="var(--text-muted)" style={iconStyle} />
                            <input type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={inputFieldStyle} />
                        </div>
                        {errors.confirmPassword && <ErrorMsg msg={errors.confirmPassword} />}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );

    const renderVerifyFields = () => (
        <div className="input-group">
            <label style={labelStyle}>Enter 6-Digit OTP</label>
            <div style={inputContainerStyle(!!errors.otp)}>
                <Key size={18} color="var(--text-muted)" style={iconStyle} />
                <input type="text" maxLength={6} placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} style={inputFieldStyle} />
            </div>
            {errors.otp && <ErrorMsg msg={errors.otp} />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                    OTP sent to {email}. Check your mail.
                </p>
                <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resendTimer > 0 || loading}
                    style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '0.8rem',
                        color: resendTimer > 0 ? 'var(--text-muted)' : 'var(--success)',
                        cursor: resendTimer > 0 ? 'default' : 'pointer',
                        fontWeight: 600
                    }}
                >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                </button>
            </div>
        </div>
    );

    const renderForgotFields = () => (
        <div className="input-group">
            <label style={labelStyle}>Email Address</label>
            <div style={inputContainerStyle(!!errors.email)}>
                <Mail size={18} color="var(--text-muted)" style={iconStyle} />
                <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputFieldStyle} />
            </div>
            {errors.email && <ErrorMsg msg={errors.email} />}
        </div>
    );

    const renderResetFields = () => (
        <>
            <div className="input-group">
                <label style={labelStyle}>Enter OTP</label>
                <div style={inputContainerStyle(!!errors.otp)}>
                    <Key size={18} color="var(--text-muted)" style={iconStyle} />
                    <input type="text" maxLength={6} placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} style={inputFieldStyle} />
                </div>
                {errors.otp && <ErrorMsg msg={errors.otp} />}
            </div>
            <div className="input-group">
                <label style={labelStyle}>New Password</label>
                <div style={inputContainerStyle(!!errors.password)}>
                    <Lock size={18} color="var(--text-muted)" style={iconStyle} />
                    <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={inputFieldStyle} />
                </div>
                {errors.password && <ErrorMsg msg={errors.password} />}
            </div>
            <div className="input-group">
                <label style={labelStyle}>Confirm New Password</label>
                <div style={inputContainerStyle(!!errors.confirmPassword)}>
                    <Lock size={18} color="var(--text-muted)" style={iconStyle} />
                    <input type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={inputFieldStyle} />
                </div>
                {errors.confirmPassword && <ErrorMsg msg={errors.confirmPassword} />}
            </div>
        </>
    );

    const getButtonText = () => {
        if (loading) return 'Processing...';
        if (step === 'auth') return isLogin ? 'Sign In' : 'Create Account';
        if (step === 'verify') return 'Verify OTP';
        if (step === 'forgot') return 'Send Reset OTP';
        if (step === 'reset') return 'Reset Password';
        return '';
    };

    return (
        <div style={containerStyle}>
            <VideoBackground />
            {/* Background Decorators */}
            <div style={bgDecoratorTL} />
            <div style={bgDecoratorBR} />

            <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                style={cardStyle}
            >
                {(step !== 'auth') && (
                    <button onClick={() => setStep('auth')} style={backButtonStyle}>
                        <ArrowLeft size={18} /> Back
                    </button>
                )}

                <div style={iconBubbleStyle}>
                    <Leaf size={32} fill="currentColor" />
                </div>

                <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', textAlign: 'center' }}>
                    {step === 'auth' ? (isLogin ? 'Welcome Back' : 'Create Account') :
                        step === 'verify' ? 'Verify OTP' :
                            step === 'forgot' ? 'Forgot Password' : 'Reset Password'}
                </h2>

                {message && (
                    <div style={{ background: 'rgba(76, 175, 80, 0.1)', color: 'var(--success)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '16px', textAlign: 'center', width: '100%' }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {step === 'auth' && renderAuthFields()}
                    {step === 'verify' && renderVerifyFields()}
                    {step === 'forgot' && renderForgotFields()}
                    {step === 'reset' && renderResetFields()}

                    <button
                        type="submit" disabled={loading} className="btn-primary"
                        style={{ width: '100%', padding: '14px', marginTop: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: 600, opacity: loading ? 0.7 : 1 }}
                    >
                        {getButtonText()}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                {step === 'auth' && (
                    <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button onClick={toggleMode} style={toggleModeButtonStyle}>
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

// Styles
const containerStyle: React.CSSProperties = {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', overflow: 'hidden'
};

const cardStyle: React.CSSProperties = {
    width: '100%', maxWidth: '440px', padding: '40px', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'
};

const bgDecoratorTL: React.CSSProperties = {
    position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px',
    background: 'radial-gradient(circle, var(--success) 0%, transparent 70%)', opacity: 0.15, filter: 'blur(60px)', zIndex: 0
};

const bgDecoratorBR: React.CSSProperties = {
    position: 'absolute', bottom: '-10%', left: '-5%', width: '400px', height: '400px',
    background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)', opacity: 0.1, filter: 'blur(60px)', zIndex: 0
};

const iconBubbleStyle: React.CSSProperties = {
    background: 'var(--primary)', padding: '16px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'white', marginBottom: '24px', boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)'
};

const backButtonStyle: React.CSSProperties = {
    position: 'absolute', top: '20px', left: '20px', background: 'none', border: 'none', color: 'var(--text-muted)',
    display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '0.9rem'
};

const toggleModeButtonStyle: React.CSSProperties = {
    background: 'none', border: 'none', color: 'var(--success)', fontWeight: 600, cursor: 'pointer', padding: 0
};

const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px', color: 'var(--text)'
};

const inputContainerStyle = (hasError: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.03)',
    border: `1px solid ${hasError ? 'var(--danger)' : 'var(--border)'}`, borderRadius: '10px', padding: '0 14px',
    transition: 'all 0.2s ease', boxShadow: hasError ? '0 0 0 1px var(--danger)' : 'none'
});

const iconStyle: React.CSSProperties = { marginRight: '10px' };

const inputFieldStyle: React.CSSProperties = {
    flex: 1, background: 'transparent', border: 'none', padding: '12px 0', color: 'var(--text)', fontSize: '0.95rem', outline: 'none'
};

const ErrorMsg = ({ msg }: { msg: string }) => (
    <motion.div
        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--danger)', fontSize: '0.8rem', marginTop: '6px' }}
    >
        <AlertCircle size={14} />
        <span>{msg}</span>
    </motion.div>
);

export default Auth;
