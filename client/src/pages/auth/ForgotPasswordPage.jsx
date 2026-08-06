import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Mail, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setLoading(true);
      await authAPI.forgotPassword(email);
      setSubmitted(true);
      toast.success('Password reset link sent');
    } catch (err) {
      toast.error(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Reset Password</h2>
        <p className="text-xs text-dark-400 mt-1">
          Enter your email to receive a password reset link
        </p>
      </div>

      {submitted ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6" />
          </div>
          <p className="text-sm text-dark-300">
            If an account exists for <span className="text-white font-medium">{email}</span>, you will receive an email shortly with instructions.
          </p>
          <Link to="/login" className="inline-flex items-center text-xs text-brand-400 font-semibold">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" className="w-full" loading={loading}>
            Send Reset Link
          </Button>

          <div className="text-center pt-2">
            <Link to="/login" className="inline-flex items-center text-xs text-dark-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
