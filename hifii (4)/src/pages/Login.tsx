import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useFullscreen } from '../context/FullscreenContext';
import { 
  LogIn, 
  AlertCircle, 
  Loader2, 
  Sun, 
  Moon, 
  Maximize2, 
  Minimize2, 
  Eye, 
  EyeOff, 
  KeyRound, 
  Mail, 
  UserX, 
  ShieldAlert,
  HelpCircle 
} from 'lucide-react';
import { cn } from '../lib/utils';
import BrandLogo from '../components/common/BrandLogo';

export default function Login() {
  const { signInWithEmail } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analyze the error message to identify exactly where the problem is
  const errorDetails = useMemo(() => {
    if (!error) return null;
    const lower = error.toLowerCase();

    if (lower.includes('no account found') || lower.includes('account not found') || lower.includes('email format') || lower.includes('valid email')) {
      return {
        field: 'email',
        title: 'Account Not Found',
        icon: UserX,
        color: 'text-amber-400',
        borderColor: 'border-amber-500/30',
        bgColor: 'bg-amber-500/10',
        hint: 'Please check for typos in your email, or ask a System Administrator to create your staff profile under Settings > User Management.'
      };
    }

    if (lower.includes('incorrect password') || lower.includes('pin') || lower.includes('password is required') || lower.includes('password or pin')) {
      return {
        field: 'password',
        title: 'Incorrect Password / PIN',
        icon: KeyRound,
        color: 'text-rose-400',
        borderColor: 'border-rose-500/30',
        bgColor: 'bg-rose-500/10',
        hint: 'Check Caps Lock. You can use your assigned password or your 4-digit security PIN. Contact your Admin if you need a quick credential reset.'
      };
    }

    if (lower.includes('suspended') || lower.includes('deactivated') || lower.includes('inactive')) {
      return {
        field: 'email',
        title: 'Account Suspended',
        icon: ShieldAlert,
        color: 'text-red-400',
        borderColor: 'border-red-500/30',
        bgColor: 'bg-red-500/10',
        hint: 'This profile is currently marked Inactive. Please reach out to your IT administrator or Director to reactivate access.'
      };
    }

    return {
      field: 'general',
      title: 'Authentication Error',
      icon: AlertCircle,
      color: 'text-red-400',
      borderColor: 'border-red-500/30',
      bgColor: 'bg-red-500/10',
      hint: 'Please verify your information and try again.'
    };
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await signInWithEmail(email, password);
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center p-4 font-sans relative transition-colors duration-200",
      theme === 'dark' ? "bg-[#0B0B0E] text-gray-100" : "bg-slate-50 text-slate-900"
    )}>
      {/* Top right action controls: Fullscreen & Theme */}
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button
          onClick={toggleFullscreen}
          className={cn(
            "p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-semibold shadow-xs cursor-pointer",
            theme === 'dark' 
              ? "bg-[#15151A] border-[#2A2A35] text-slate-300 hover:bg-[#1F1F28]" 
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
          )}
          title={isFullscreen ? "Exit Fullscreen (ESC)" : "Enter Fullscreen (F)"}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4 text-blue-500" /> : <Maximize2 className="w-4 h-4" />}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          <kbd className="text-[10px] font-mono opacity-60 ml-0.5">{isFullscreen ? 'ESC' : 'F'}</kbd>
        </button>

        <button
          onClick={toggleTheme}
          className={cn(
            "p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-semibold shadow-xs cursor-pointer",
            theme === 'dark' 
              ? "bg-[#15151A] border-[#2A2A35] text-amber-400 hover:bg-[#1F1F28]" 
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
          )}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#1848A0]" />}
          <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      <div className={cn(
        "border rounded-3xl p-8 max-w-md w-full shadow-2xl transition-all",
        theme === 'dark' ? "bg-[#15151A] border-[#2A2A35]" : "bg-white border-slate-200"
      )}>
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-4 p-2 bg-[#1848A0]/10 rounded-2xl border border-[#1848A0]/20 inline-block shadow-sm">
            <BrandLogo size="xl" />
          </div>
          <h1 className={cn("text-2xl font-bold tracking-tight mb-1", theme === 'dark' ? "text-white" : "text-slate-900")}>
            Welcome Back
          </h1>
          <p className={cn("text-sm", theme === 'dark' ? "text-gray-400" : "text-slate-500")}>
            Sign in to access your HIFI ONE workspace
          </p>
        </div>
        
        {/* Rich Error Alert explaining WHERE the problem is */}
        {error && errorDetails && (
          <div className={cn(
            "mb-6 p-4 rounded-2xl border text-left flex flex-col gap-2.5 transition-all animate-in fade-in slide-in-from-top-2 duration-200 shadow-sm",
            errorDetails.bgColor,
            errorDetails.borderColor
          )}>
            <div className="flex items-center gap-2.5">
              <errorDetails.icon className={cn("w-5 h-5 shrink-0", errorDetails.color)} />
              <span className={cn("font-bold text-xs uppercase tracking-wider", errorDetails.color)}>
                {errorDetails.title}
              </span>
            </div>
            
            <p className={cn("text-xs font-medium leading-relaxed", theme === 'dark' ? "text-slate-200" : "text-slate-800")}>
              {error}
            </p>

            {errorDetails.hint && (
              <div className="pt-2 border-t border-white/10 flex items-start gap-1.5 text-[11px] opacity-85">
                <HelpCircle className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", errorDetails.color)} />
                <span>{errorDetails.hint}</span>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5 ml-1">
              <label className={cn("block text-xs font-semibold uppercase tracking-wider", theme === 'dark' ? "text-gray-400" : "text-slate-600")}>
                Email Address
              </label>
              {errorDetails?.field === 'email' && (
                <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                  <UserX className="w-3 h-3" /> Check Email
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="name@company.com"
                className={cn(
                  "w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all",
                  errorDetails?.field === 'email'
                    ? "border-amber-500 ring-2 ring-amber-500/30"
                    : "focus:ring-2 focus:ring-[#1848A0]",
                  theme === 'dark' 
                    ? "bg-[#0B0B0E] border-[#2A2A35] text-white placeholder-gray-600" 
                    : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
                )}
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 ml-1">
              <label className={cn("block text-xs font-semibold uppercase tracking-wider", theme === 'dark' ? "text-gray-400" : "text-slate-600")}>
                Password or Security PIN
              </label>
              {errorDetails?.field === 'password' && (
                <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                  <KeyRound className="w-3 h-3" /> Check Password/PIN
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter password or 4-digit PIN"
                className={cn(
                  "w-full border rounded-xl pl-4 pr-11 py-3 text-sm focus:outline-none transition-all",
                  errorDetails?.field === 'password'
                    ? "border-rose-500 ring-2 ring-rose-500/30"
                    : "focus:ring-2 focus:ring-[#1848A0]",
                  theme === 'dark' 
                    ? "bg-[#0B0B0E] border-[#2A2A35] text-white placeholder-gray-600" 
                    : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
                )}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={cn(
                  "absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors cursor-pointer",
                  theme === 'dark' ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900"
                )}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className={cn("mt-1.5 ml-1 text-[11px]", theme === 'dark' ? "text-slate-500" : "text-slate-400")}>
              You can log in using either your account password or your 4-digit PIN.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#1848A0] hover:bg-[#003880] disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors py-3.5 px-6 rounded-xl font-bold text-sm shadow-lg mt-6 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

