import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './Input';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
    variant?: 'primary' | 'outline' | 'ghost';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, children, isLoading, variant = 'primary', ...props }, ref) => {
        const baseStyles = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 w-full active:scale-[0.98]";

        const variants = {
            primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
            outline: "border border-slate-300 bg-white hover:bg-slate-50 text-slate-700",
            ghost: "hover:bg-slate-100 text-slate-700",
        };

        return (
            <button ref={ref} className={cn(baseStyles, variants[variant], className)} disabled={isLoading} {...props}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {children}
            </button>
        );
    }
);
Button.displayName = 'Button';