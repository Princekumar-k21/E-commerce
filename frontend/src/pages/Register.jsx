import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../redux/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User, Mail, Lock, UserPlus } from 'lucide-react';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const onSubmit = async (data) => {
    try {
      await dispatch(
        registerUser({
          name: data.name,
          email: data.email,
          password: data.password,
          role: data.role,
        })
      ).unwrap();
      toast.success('Registration successful! Check your email for verification.');
      navigate('/login');
    } catch (err) {
      toast.error(err || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
      
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight">Create Account</h2>
        <p className="text-slate-500 text-sm">Join Shopify MERN to browse storefronts or start selling products.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div className="space-y-1 relative">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
          <div className="relative">
            <input
              type="text"
              placeholder="John Doe"
              {...register('name', { required: 'Full name is required' })}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-sm rounded-lg focus:outline-none focus:border-purple-500"
            />
            <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
          </div>
          {errors.name && <span className="text-red-500 text-xxs font-semibold">{errors.name.message}</span>}
        </div>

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
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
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

        {/* Role choice */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">I want to register as</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                value="customer"
                defaultChecked
                {...register('role')}
                className="text-purple-600 focus:ring-purple-500 h-4 w-4"
              />
              Customer
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                value="seller"
                {...register('role')}
                className="text-purple-600 focus:ring-purple-500 h-4 w-4"
              />
              Seller (Requires approval)
            </label>
          </div>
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
              <UserPlus className="h-4.5 w-4.5" />
              Sign Up
            </>
          )}
        </button>
      </form>

      <div className="text-center pt-2">
        <p className="text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">
            Sign In
          </Link>
        </p>
      </div>

    </div>
  );
}
