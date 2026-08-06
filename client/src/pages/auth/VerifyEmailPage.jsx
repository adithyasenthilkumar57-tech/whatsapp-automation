import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authAPI } from '../../api';
import Loader from '../../components/common/Loader';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token missing');
      return;
    }

    authAPI.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed or token expired.');
      });
  }, [token]);

  return (
    <div className="text-center py-6 space-y-4">
      {status === 'verifying' && (
        <Loader text="Verifying your email address..." />
      )}

      {status === 'success' && (
        <>
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white">Email Verified!</h2>
          <p className="text-sm text-dark-300">{message}</p>
          <div className="pt-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center px-6 py-2.5 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors text-sm"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="w-14 h-14 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white">Verification Failed</h2>
          <p className="text-sm text-rose-300">{message}</p>
          <div className="pt-4">
            <Link
              to="/login"
              className="inline-flex items-center text-xs text-brand-400 font-semibold"
            >
              Back to Login
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
