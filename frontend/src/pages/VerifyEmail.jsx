import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import API from '../utils/api';
import { CheckCircle, XCircle } from 'lucide-react';

export default function VerifyEmail() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const token = searchParams.get('token');

  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const performVerification = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token was not found in the link.');
        return;
      }

      try {
        const res = await API.get(`/auth/verify-email?token=${token}`);
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification token is invalid or has expired.');
      }
    };

    performVerification();
  }, [token]);

  return (
    <div className="max-w-md mx-auto my-16 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl text-center space-y-6">
      
      {status === 'verifying' && (
        <div className="space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 mx-auto"></div>
          <h2 className="text-2xl font-bold">Verifying Email Address</h2>
          <p className="text-slate-500 text-sm">Please hold on while we process your request...</p>
        </div>
      )}

      {status === 'success' && (
        <div className="space-y-4">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto animate-bounce" />
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Verification Successful!</h2>
          <p className="text-slate-500 text-sm">{message}</p>
          <div className="pt-4">
            <Link
              to="/login"
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-semibold rounded-lg shadow-md hover:brightness-105 transition-all inline-block"
            >
              Go to Login
            </Link>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-4">
          <XCircle className="h-16 w-16 text-red-500 mx-auto" />
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Verification Failed</h2>
          <p className="text-slate-500 text-sm">{message}</p>
          <div className="pt-4">
            <Link
              to="/register"
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-all inline-block"
            >
              Sign Up Again
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
