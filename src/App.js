import React, { useState, useEffect } from 'react';
import { Lock, Mail, User, Eye, EyeOff, LogOut, UserPlus, LogIn } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('login'); // 'login', 'register', 'dashboard'
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Load users from localStorage on mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    try {
      const storedUsers = localStorage.getItem('auth_users');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      }
    } catch (error) {
      console.log('No existing users found');
    }
  };

  const saveUsers = (updatedUsers) => {
    try {
      localStorage.setItem('auth_users', JSON.stringify(updatedUsers));
      setUsers(updatedUsers);
    } catch (error) {
      console.error('Error saving users:', error);
    }
  };

  // Simple password hashing
  const hashPassword = (password) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  };

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateForm = (isRegister) => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (isRegister) {
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!validateEmail(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isRegister && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (!validateForm(true)) return;

    // Check if username or email already exists
    const existingUser = users.find(
        u => u.username === formData.username || u.email === formData.email
    );

    if (existingUser) {
      setMessage({
        type: 'error',
        text: existingUser.username === formData.username
            ? 'Username already exists'
            : 'Email already registered'
      });
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      username: formData.username,
      email: formData.email,
      password: hashPassword(formData.password),
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);

    setMessage({ type: 'success', text: 'Registration successful! Please login.' });
    setTimeout(() => {
      setView('login');
      setFormData({ username: '', email: '', password: '', confirmPassword: '' });
      setMessage({ type: '', text: '' });
    }, 2000);
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!validateForm(false)) return;

    const user = users.find(
        u => u.username === formData.username &&
            u.password === hashPassword(formData.password)
    );

    if (user) {
      setCurrentUser(user);
      setView('dashboard');
      setMessage({ type: 'success', text: 'Login successful!' });
      setFormData({ username: '', email: '', password: '', confirmPassword: '' });
    } else {
      setMessage({ type: 'error', text: 'Invalid username or password' });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
    setMessage({ type: '', text: '' });
    setFormData({ username: '', email: '', password: '', confirmPassword: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  if (view === 'dashboard' && currentUser) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back!</h2>
              <p className="text-gray-600">You are successfully logged in</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Username:</span>
                <span className="text-gray-800 font-semibold">{currentUser.username}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Email:</span>
                <span className="text-gray-800 font-semibold">{currentUser.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Member Since:</span>
                <span className="text-gray-800 font-semibold">
                {new Date(currentUser.createdAt).toLocaleDateString()}
              </span>
              </div>
            </div>

            <button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition duration-200 flex items-center justify-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {view === 'register' ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-gray-600">
              {view === 'register'
                  ? 'Sign up to get started'
                  : 'Sign in to your account'}
            </p>
          </div>

          {message.text && (
              <div className={`mb-6 p-4 rounded-lg ${
                  message.type === 'success'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message.text}
              </div>
          )}

          <form onSubmit={view === 'register' ? handleRegister : handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition ${
                        errors.username ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter your username"
                />
              </div>
              {errors.username && (
                  <p className="mt-1 text-sm text-red-600">{errors.username}</p>
              )}
            </div>

            {view === 'register' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition ${
                            errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition ${
                        errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter your password"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {view === 'register' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type={showPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition ${
                            errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Confirm your password"
                    />
                  </div>
                  {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>
            )}

            <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition duration-200 flex items-center justify-center gap-2"
            >
              {view === 'register' ? (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Create Account
                  </>
              ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
                onClick={() => {
                  setView(view === 'register' ? 'login' : 'register');
                  setFormData({ username: '', email: '', password: '', confirmPassword: '' });
                  setErrors({});
                  setMessage({ type: '', text: '' });
                }}
                className="text-blue-600 hover:text-blue-700 font-medium transition"
            >
              {view === 'register'
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
  );
}