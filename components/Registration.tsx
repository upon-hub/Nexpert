import React, { useState } from 'react';
import { User, Mail, Lock, ArrowLeft, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface RegistrationProps {
  onSuccess: () => void;
  onBack: () => void;
}

const Registration: React.FC<RegistrationProps> = ({ onSuccess, onBack }) => {
  const { register, login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: 'parent' as 'parent' | 'student',
    agreeToTerms: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): { valid: boolean; message: string } => {
    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number' };
    }
    return { valid: true, message: '' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError('');

    // Validation
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordValidation = validatePassword(formData.password);
      if (!passwordValidation.valid) {
        newErrors.password = passwordValidation.message;
      }
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        accountType: formData.accountType,
      });
      
      // Auto-login after registration
      await login({ email: formData.email, password: formData.password });
      onSuccess();
    } catch (error: any) {
      setSubmitError(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-md border border-white">
        <button 
          onClick={onBack} 
          className="mb-5 text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-2 font-medium text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </button>

        <div className="text-center mb-5">
          <div className="w-11 h-11 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-medium text-xl shadow-sm mx-auto mb-6">N</div>
          <h2 className="text-lg font-serif font-medium text-indigo-950">Create Account</h2>
          <p className="text-slate-500 mt-2 font-medium">Start your academic journey with Nexpert.</p>
        </div>

        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-widest px-1 mb-2 block">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full bg-slate-50 border ${errors.name ? 'border-red-300' : 'border-slate-100'} px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium`}
                placeholder="John Smith"
              />
            </div>
            {errors.name && <p className="text-red-500 text-xs mt-1 px-1">{errors.name}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-widest px-1 mb-2 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full bg-slate-50 border ${errors.email ? 'border-red-300' : 'border-slate-100'} px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium`}
                placeholder="john@example.com"
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1 px-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-widest px-1 mb-2 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={`w-full bg-slate-50 border ${errors.password ? 'border-red-300' : 'border-slate-100'} px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium`}
                placeholder="••••••••"
              />
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1 px-1">{errors.password}</p>}
            {formData.password && !errors.password && validatePassword(formData.password).valid && (
              <p className="text-emerald-500 text-xs mt-1 px-1 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Password strength: Good
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-widest px-1 mb-2 block">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className={`w-full bg-slate-50 border ${errors.confirmPassword ? 'border-red-300' : 'border-slate-100'} px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium`}
                placeholder="••••••••"
              />
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 px-1">{errors.confirmPassword}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-widest px-1 mb-2 block">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, accountType: 'parent' })}
                className={`p-6 rounded-2xl border transition-all ${
                  formData.accountType === 'parent'
                    ? 'bg-indigo-50 border-indigo-600 shadow-sm'
                    : 'bg-slate-50 border-slate-100 hover:border-indigo-300'
                }`}
              >
                <div className="text-center">
                  <div className={`text-lg font-semibold ${formData.accountType === 'parent' ? 'text-indigo-950' : 'text-slate-400'}`}>
                    Parent
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Manage multiple students</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, accountType: 'student' })}
                className={`p-6 rounded-2xl border transition-all ${
                  formData.accountType === 'student'
                    ? 'bg-indigo-50 border-indigo-600 shadow-sm'
                    : 'bg-slate-50 border-slate-100 hover:border-indigo-300'
                }`}
              >
                <div className="text-center">
                  <div className={`text-lg font-semibold ${formData.accountType === 'student' ? 'text-indigo-950' : 'text-slate-400'}`}>
                    Student
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Independent scholar</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreeToTerms}
                onChange={(e) => setFormData({ ...formData, agreeToTerms: e.target.checked })}
                className="mt-1 w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
              />
              <span className="text-sm text-slate-600">
                I agree to the <a href="#" className="text-indigo-600 hover:underline font-semibold">Terms and Conditions</a> and <a href="#" className="text-indigo-600 hover:underline font-semibold">Privacy Policy</a>
              </span>
            </label>
            {errors.agreeToTerms && <p className="text-red-500 text-xs mt-1 px-1">{errors.agreeToTerms}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-medium shadow-sm shadow-indigo-100 hover:brightness-110 active:scale-95 transition-all text-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-sm text-slate-500">
            Already have an account?{' '}
            <button onClick={onBack} className="text-indigo-600 hover:underline font-semibold">
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Registration;
