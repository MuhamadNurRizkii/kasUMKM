import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  User,
  AtSign,
} from "lucide-react";
import BrandShowcase from "../components/BrandShowcase";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isError, setIsError] = useState(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleRegister = (e) => {
    e.preventDefault();
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
    }

    if (password !== confirmPassword) {
      setIsError(true);
      setFeedback("Konfirmasi password tidak cocok dengan password.");
      return;
    }

    if (password.length < 6) {
      setIsError(true);
      setFeedback("Password minimal harus 6 karakter.");
      return;
    }

    setIsError(false);
    setFeedback(`Mendaftarkan akun baru untuk "${name}"...`);

    redirectTimerRef.current = setTimeout(() => {
      setFeedback("Pendaftaran berhasil! Mengarahkan ke halaman masuk...");
      setTimeout(() => {
        navigate("/login");
      }, 900);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center">
      <main className="w-full">
        <div className="w-full min-h-[92vh] flex flex-col lg:flex-row items-stretch justify-center p-3 sm:p-6 lg:p-8">
          <div className="w-full max-w-6xl mx-auto rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl flex flex-col lg:flex-row">
            {/* Kolom Kiri: Branding & Visual Showcase */}
            <BrandShowcase />

            {/* Kolom Kanan: Kartu Form Register */}
            <div className="w-full lg:w-7/12 bg-surface-container-lowest p-6 sm:p-12 lg:p-14 flex items-center justify-center">
              <div className="w-full max-w-md flex flex-col justify-center">
                {/* Header Teks Form */}
                <div className="text-left mb-6">
                  <h2 className="font-headline text-[30px] leading-[38px] font-bold tracking-[-0.015em] text-primary">
                    Daftar Usaha Baru
                  </h2>
                  <p className="text-[14px] leading-[20px] text-on-surface-variant mt-1.5">
                    Buat akun KasUMKM untuk mulai mencatat keuangan toko Anda
                  </p>
                </div>

                {/* Form Input Fields */}
                <form className="flex flex-col gap-3.5" onSubmit={handleRegister}>
                  {/* Nama Lengkap */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-[13px] leading-[18px] text-on-surface font-medium"
                      htmlFor="nameInput"
                    >
                      Nama Lengkap
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center pointer-events-none text-secondary">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="nameInput"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
                      />
                    </div>
                  </div>

                  {/* Username */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-[13px] leading-[18px] text-on-surface font-medium"
                      htmlFor="usernameInput"
                    >
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center pointer-events-none text-secondary">
                        <AtSign className="w-4 h-4" />
                      </div>
                      <input
                        id="usernameInput"
                        name="username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Masukkan username toko / kasir"
                        className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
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
                        placeholder="Minimal 6 karakter"
                        className="w-full pl-11 pr-11 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Tampilkan atau sembunyikan password"
                        className="absolute right-3.5 flex items-center justify-center text-outline hover:text-on-surface transition-colors p-1 rounded focus:outline-none cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Konfirmasi Password Input with Toggle Visibility */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="text-[13px] leading-[18px] text-on-surface font-medium"
                      htmlFor="confirmPasswordInput"
                    >
                      Konfirmasi Password
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center pointer-events-none text-secondary">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="confirmPasswordInput"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi password Anda"
                        className="w-full pl-11 pr-11 py-2.5 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label="Tampilkan atau sembunyikan konfirmasi password"
                        className="absolute right-3.5 flex items-center justify-center text-outline hover:text-on-surface transition-colors p-1 rounded focus:outline-none cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Tombol Daftar Utama */}
                  <button
                    type="submit"
                    className="w-full mt-2 py-3 px-4 bg-primary text-on-primary font-headline text-[16px] leading-[24px] font-semibold rounded-lg hover:bg-tertiary shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Daftar Akun</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Login Prompt Footer */}
                <div className="mt-6 text-center">
                  <p className="text-[14px] leading-[20px] text-on-surface-variant">
                    Sudah memiliki akun KasUMKM?{" "}
                    <Link
                      to="/login"
                      className="font-medium text-primary-container hover:underline ml-1"
                    >
                      Masuk Sekarang
                    </Link>
                  </p>
                </div>

                {/* Feedback Status Toast Area */}
                {feedback && (
                  <div
                    role="status"
                    className={`mt-4 p-3 rounded-lg text-center text-[12px] leading-[16px] transition-all ${
                      isError
                        ? "bg-error-container text-error font-medium"
                        : "bg-secondary-fixed text-on-secondary-fixed"
                    }`}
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
