import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Eye, EyeOff, Lock, User, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import BrandShowcase from "../components/BrandShowcase";
import { useAuth } from "../../../contexts/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      await login({
        username: username.trim(),
        password,
      });

      const msg = "Berhasil masuk! Mengarahkan ke Dashboard...";
      setSuccessMsg(msg);
      toast.success(msg);
      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (err) {
      const errMsg = err.message || "Gagal masuk. Periksa kembali username dan password Anda.";
      setErrorMsg(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    toast("Silakan hubungi administrator Toko untuk reset password.", {
      icon: "ℹ️",
    });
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
                  {/* Username Input */}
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
                        name="username"
                        type="text"
                        required
                        disabled={loading}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Masukkan username"
                        className="w-full pl-11 pr-4 py-3 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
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
                        disabled={loading}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password Anda"
                        className="w-full pl-11 pr-11 py-3 bg-surface-container-low rounded-lg text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border-0"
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

                  {/* Options Row: Lupa password */}
                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[13px] leading-[18px] text-primary font-medium hover:underline transition-all cursor-pointer"
                    >
                      Lupa password?
                    </button>
                  </div>

                  {/* Tombol Masuk Utama */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 py-3.5 px-4 bg-primary text-on-primary font-headline text-[16px] leading-[24px] font-semibold rounded-lg hover:bg-tertiary shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <>
                        <span>Masuk</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Feedback Status Alert */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 p-3 bg-error-container text-error rounded-lg text-center text-[13px] leading-[18px] font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="mt-4 p-3 bg-secondary-fixed text-on-secondary-fixed rounded-lg text-center text-[13px] leading-[18px] font-medium"
                  >
                    {successMsg}
                  </div>
                )}

                {/* Register Prompt & Support Footer */}
                <div className="mt-8 text-center">
                  <p className="text-[14px] leading-[20px] text-on-surface-variant">
                    Belum punya akun KasUMKM?{" "}
                    <Link
                      to="/register"
                      className="font-medium text-primary hover:underline ml-1 cursor-pointer"
                    >
                      Daftar Usaha Baru
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
