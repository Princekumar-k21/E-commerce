import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../redux/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, LogIn } from 'lucide-react';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    // Redirect if authenticated
    if (isAuthenticated && user) {
      if (user.role === 'seller') {
        navigate('/seller/dashboard');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    }

    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, user, navigate, dispatch]);

  const onSubmit = async (data) => {
    try {
      await dispatch(loginUser({ email: data.email, password: data.password })).unwrap();
      toast.success('Logged in successfully!');
    } catch (err) {
      toast.error(err || 'Failed to sign in. Please verify credentials.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
      
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back</h2>
        <p className="text-slate-500 text-sm">Please log in to your account to continue shopping or managing storefronts.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div className="space-y-1 relative">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email Address</label>
          <div className="relative">
            <input
              type="email"
              placeholder="name@example.com"
              {...register('email', {
                required: 'Email address is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address format' },
              })}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-sm rounded-lg focus:outline-none focus:border-purple-500"
            />
            <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
          </div>
          {errors.email && <span className="text-red-500 text-xxs font-semibold">{errors.email.message}</span>}
        </div>

        {/* Password */}
        <div className="space-y-1 relative">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
            <a href="#" className="text-xxs font-semibold text-purple-600 dark:text-purple-400 hover:underline">Forgot password?</a>
          </div>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' },
              })}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-sm rounded-lg focus:outline-none focus:border-purple-500"
            />
            <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
          </div>
          {errors.password && <span className="text-red-500 text-xxs font-semibold">{errors.password.message}</span>}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-105 disabled:opacity-50 text-white font-semibold text-sm rounded-lg shadow-lg shadow-purple-600/10 transition-all"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          ) : (
            <>
              <LogIn className="h-4.5 w-4.5" />
              Sign In
            </>
          )}
        </button>
      </form>

      <div className="text-center pt-2">
        <p className="text-xs text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">
            Create an account
          </Link>
        </p>
      </div>

    </div>
  );
}
