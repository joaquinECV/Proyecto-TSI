import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "../../lib/utils";

export type AnimatedBadgeStatus = "neutral" | "info" | "loading" | "success" | "warning" | "danger";

interface AnimatedBadgeProps extends HTMLMotionProps<"div"> {
    status?: AnimatedBadgeStatus;
    size?: "sm" | "md" | "lg";
    children: React.ReactNode;
}

export function AnimatedBadge({ 
    status = "neutral", 
    size = "sm", 
    children, 
    className, 
    onClick, 
    ...props 
}: AnimatedBadgeProps) {
    
    const styles = {
        neutral: { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200" },
        info: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" },
        loading: { bg: "bg-sky-100", text: "text-sky-700", border: "border-sky-200" },
        success: { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" },
        warning: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
        danger: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
    };

    const sizes = {
        sm: "px-2 py-0.5 text-xs gap-1.5",
        md: "px-2.5 py-1 text-sm gap-2",
        lg: "px-3 py-1.5 text-base gap-2",
    };

    const activeStyle = styles[status];

    const renderIcon = () => {
        if (status === "success") {
            return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                </svg>
            );
        }
        if (status === "danger") {
            return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                </svg>
            );
        }
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                 <circle cx="12" cy="12" r="10" />
            </svg>
         );
    };

    return (
        <motion.div
            whileHover={onClick ? { scale: 1.05 } : {}}
            whileTap={onClick ? { scale: 0.95 } : {}}
            onClick={onClick}
            className={cn(
                "inline-flex items-center justify-center rounded-full border font-medium transition-colors shadow-sm",
                onClick ? "cursor-pointer hover:opacity-80" : "",
                activeStyle.bg,
                activeStyle.text,
                activeStyle.border,
                sizes[size],
                className
            )}
            {...props}
        >
            {renderIcon()}
            {children}
        </motion.div>
    );
}