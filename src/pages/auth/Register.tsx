import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, otpSchema, type RegisterFormValues, type OtpFormValues } from '@/lib/validations/auth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthAPI } from '@/hooks/useAuthAPI';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

export default function Register() {
    const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
    const [registeredEmail, setRegisteredEmail] = useState('');
    const { register: registerApi, verifyOtp, isLoading } = useAuthAPI();
    const setAuth = useAuthStore((state) => state.setAuth);
    const navigate = useNavigate();

    // Form Registrasi
    const { register: reg, handleSubmit: handleRegSubmit, formState: { errors: regErrors } } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
    });

    // Form OTP
    const { register: otpReg, handleSubmit: handleOtpSubmit, formState: { errors: otpErrors } } = useForm<OtpFormValues>({
        resolver: zodResolver(otpSchema),
    });

    const onRegister = async (data: RegisterFormValues) => {
        try {
            const res = await registerApi({ email: data.email, password: data.password, fullName: data.fullName });
            toast.success(res.message);
            setRegisteredEmail(data.email);
            setStep('OTP');
        } catch { 
            //
        } 
    };

    const onVerifyOtp = async (data: OtpFormValues) => {
        try {
            const res = await verifyOtp({ email: registeredEmail, otp: data.otp });
            toast.success('Verifikasi berhasil!');
            setAuth(res.user, res.token);
            navigate('/dashboard');
        } catch { 
            //
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">

                {step === 'FORM' ? (
                    <>
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Buat Akun</h1>
                            <p className="text-sm text-slate-500 mt-2">Mulai perjalanan otomasi Anda bersama kami.</p>
                        </div>

                        <form onSubmit={handleRegSubmit(onRegister)} className="space-y-4">
                            <Input label="Nama Lengkap" placeholder="John Doe" {...reg('fullName')} error={regErrors.fullName?.message} />
                            <Input label="Email" type="email" placeholder="nama@email.com" {...reg('email')} error={regErrors.email?.message} />
                            <Input label="Password" type="password" placeholder="Minimal 6 karakter" {...reg('password')} error={regErrors.password?.message} />
                            <Input label="Konfirmasi Password" type="password" placeholder="Ulangi password" {...reg('confirmPassword')} error={regErrors.confirmPassword?.message} />

                            <Button type="submit" isLoading={isLoading} className="mt-6">Daftar Sekarang</Button>
                        </form>

                        <p className="text-center text-sm text-slate-600 mt-6">
                            Sudah punya akun? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Masuk di sini</Link>
                        </p>
                    </>
                ) : (
                    <>
                        <div className="text-center mb-8">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cek Email Anda</h1>
                            <p className="text-sm text-slate-500 mt-2">Kami telah mengirimkan 6 digit kode OTP ke <span className="font-semibold text-slate-700">{registeredEmail}</span></p>
                        </div>

                        <form onSubmit={handleOtpSubmit(onVerifyOtp)} className="space-y-4">
                            <Input label="Kode OTP" placeholder="123456" maxLength={6} className="text-center text-lg tracking-[0.5em]" {...otpReg('otp')} error={otpErrors.otp?.message} />
                            <Button type="submit" isLoading={isLoading} className="mt-4">Verifikasi & Masuk</Button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}