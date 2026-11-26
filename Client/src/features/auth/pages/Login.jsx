import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Eye, EyeOff, Lock, User } from "lucide-react";
import BrandShowcase from "../components/BrandShowcase";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleLogin = (event) => {
    event.preventDefault();
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
    }

    setFeedback(`Menghubungkan ke buku kas untuk "${identifier}"...`);
    redirectTimerRef.current = setTimeout(() => {
      setFeedback("Berhasil masuk! Mengarahkan ke Dashboard KasUMKM...");
    }, 700);
  };

  const handleForgotPassword = () => {
    setFeedback(
      "Silakan hubungi administrator Toko atau gunakan pemulihan email.",
    );
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center">
      <main className="w-full">
        <div className="w-full min-h-[92vh] flex flex-col lg:flex-row items-stretch justify-center p-3 sm:p-6 lg:p-8">
          <div className="w-full max-w-6xl mx-auto rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl flex flex-col lg:flex-row">
            {/* Kolom Kiri: Branding & Visual Showcase */}
            <BrandShowcase />

            {/* Kolom Kanan: Kartu Form Login */}
            <div className="w-full lg:w-7/12 bg-surface-container-lowest p-6 sm:p-12 lg:p-16 flex items-center justify-center">
              <div className="w-full max-w-md flex flex-col justify-center">
                {/* Header Teks Form */}
                <div className="text-left mb-8">
                  <h2 className="font-headline text-[30px] leading-[38px] font-bold tracking-[-0.015em] text-primary">
                    Selamat Datang!
                  </h2>
                  <p className="text-[14px] leading-[20px] text-on-surface-variant mt-1.5">
                    Masuk ke akun Anda untuk melanjutkan
                  </p>
                </div>

                {/* Form Input Fields */}
                <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                  {/* Email / Username Input */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-[13px] leading-[18px] text-on-surface font-medium"
                      htmlFor="usernameInput"
                    >
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center pointer-events-none text-secondary">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="usernameInput"
                        name="identifier"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Username"
                        className="w-full pl-11 pr-4 py-3 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Password Input with Toggle Visibility */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-[13px] leading-[18px] text-on-surface font-medium"
                      htmlFor="passwordInput"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center pointer-events-none text-secondary">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="passwordInput"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password Anda"
                        className="w-full pl-11 pr-11 py-3 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Tampilkan atau sembunyikan password"
                        className="absolute right-3.5 flex items-center justify-center text-outline hover:text-on-surface transition-colors p-1 rounded focus:outline-none"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Options Row: Ingat saya & Lupa password? */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        id="rememberMe"
                        name="rememberMe"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded text-primary-container accent-primary-container cursor-pointer"
                      />
                      <span className="text-[14px] leading-[20px] text-on-surface-variant hover:text-on-surface transition-colors">
                        Ingat saya
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[14px] leading-[20px] text-primary-container font-medium hover:underline transition-all cursor-pointer"
                    >
                      Lupa password?
                    </button>
                  </div>

                  {/* Tombol Masuk Utama */}
                  <button
                    type="submit"
                    className="w-full mt-3 py-3.5 px-4 bg-primary text-on-primary font-headline text-[16px] leading-[24px] font-semibold rounded-lg hover:bg-tertiary shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Masuk</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Register Prompt & Support Footer */}
                <div className="mt-8 text-center">
                  <p className="text-[14px] leading-[20px] text-on-surface-variant">
                    Belum punya akun KasUMKM?{" "}
                    <Link
                      to="/register"
                      className="font-medium text-primary-container hover:underline ml-1 cursor-pointer"
                    >
                      Daftar Usaha Baru
                    </Link>
                  </p>
                </div>

                {/* Feedback Status Toast Area */}
                {feedback && (
                  <div
                    role="status"
                    className="mt-4 p-3 bg-secondary-fixed text-on-secondary-fixed rounded-lg text-center text-[12px] leading-[16px] transition-all"
                  >
                    {feedback}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
