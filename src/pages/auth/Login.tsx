/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@/lib/validations/auth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthAPI } from '@/hooks/useAuthAPI';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
    const { login: loginApi, googleLogin, isLoading } = useAuthAPI();
    const setAuth = useAuthStore((state) => state.setAuth);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    const onLogin = async (data: LoginFormValues) => {
        try {
            const res = await loginApi(data);

            // 1. Simpan data auth ke Zustand & LocalStorage
            setAuth(res.user, res.token);

            toast.success(res.message);

            // 2. Tentukan rute berdasarkan Role
            // Kita buat mapping sederhana agar tidak banyak 'if-else'
            const roleRedirects: Record<string, string> = {
                'CUSTOMER': '/dashboard',
                'CUSTOMER_SERVICE': '/cs/dashboard',
                'ADMIN': '/admin/dashboard',
                'SUPERADMIN': '/admin/dashboard', // Atau rute khusus superadmin jika ada
            };

            // 3. Eksekusi navigasi
            // Jika role tidak terdaftar, defaultnya ke /dashboard
            const targetPath = roleRedirects[res.user.role] || '/dashboard';

            navigate(targetPath, { replace: true });

        } catch (error: any) {
            // Tampilkan pesan error dari backend jika ada
            const errorMessage = error.response?.data?.message || 'Login gagal, silakan cek kembali';
            toast.error(errorMessage);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            const res = await googleLogin(credentialResponse.credential);

            if (res.requirePassword) {
                // Logic jika user baru dan wajib set password
                // Anda bisa alihkan state seperti OTP di atas untuk menampilkan form set password
                toast.success("Hampir selesai! Silakan atur password Anda.");
                // navigate('/set-password', { state: { googleData: res.googleData } });
            } else {
                toast.success("Login Google Berhasil");
                setAuth(res.user, res.token);
                navigate('/dashboard');
            }
        } catch {
            //
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">

                <div className="text-center mb-8">
                    <div className="mx-auto w-12 h-12 bg-blue-600 rounded-xl mb-4 flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <span className="text-white font-bold text-xl">C</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Selamat Datang Kembali</h1>
                    <p className="text-sm text-slate-500 mt-2">Silakan masuk ke akun Anda.</p>
                </div>

                <form onSubmit={handleSubmit(onLogin)} className="space-y-4">
                    <Input label="Email" type="email" placeholder="nama@email.com" {...register('email')} error={errors.email?.message} />

                    <div className="space-y-1">
                        <Input label="Password" type="password" placeholder="••••••••" {...register('password')} error={errors.password?.message} />
                        <div className="flex justify-end">
                            <Link to="/forgot-password" className="text-xs font-medium text-blue-600 hover:text-blue-700">Lupa password?</Link>
                        </div>
                    </div>

                    <Button type="submit" isLoading={isLoading} className="mt-2">Masuk</Button>
                </form>

                <div className="mt-6 flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-slate-200 after:mt-0.5 after:flex-1 after:border-t after:border-slate-200">
                    <p className="mx-4 mb-0 text-center text-xs font-semibold text-slate-500 uppercase">Atau</p>
                </div>

                <div className="mt-6 flex justify-center">
                    {/* Tombol Official Google */}
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => toast.error('Login Google dibatalkan')}
                        theme="outline"
                        size="large"
                        width="100%"
                        text="signin_with"
                    />
                </div>

                <p className="text-center text-sm text-slate-600 mt-8">
                    Belum punya akun? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Daftar sekarang</Link>
                </p>
            </div>
        </div>
    );
}