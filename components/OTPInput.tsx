"use client";

import React, { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface OTPInputProps {
    length?: number;
    value?: string;
    onChange?: (value: string) => void;
    onComplete?: (value: string) => void;
    disabled?: boolean;
    error?: boolean;
    className?: string;
}

export default function OTPInput({
                                     length = 6,
                                     value = "",
                                     onChange,
                                     onComplete,
                                     disabled = false,
                                     error = false,
                                     className,
                                 }: OTPInputProps) {
    const [otp, setOtp] = useState<string[]>(() => {
        const initial = value.split("").slice(0, length);
        return Array.from({ length }, (_, i) => initial[i] || "");
    });

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    // Sync internal state if external value changes
    useEffect(() => {
        const updated = value.split("").slice(0, length);
        const newOtp = Array.from({ length }, (_, i) => updated[i] || "");
        setOtp(newOtp);
    }, [value, length]);

    const updateOtp = (newOtp: string[]) => {
        setOtp(newOtp);
        const combined = newOtp.join("");
        if (onChange) onChange(combined);

        if (combined.length === length && !newOtp.includes("")) {
            if (onComplete) onComplete(combined);
        }
    };

    const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;
        // Extract only digits
        const digitsOnly = inputValue.replace(/\D/g, "");

        if (!digitsOnly) {
            const newOtp = [...otp];
            newOtp[index] = "";
            updateOtp(newOtp);
            return;
        }

        const newOtp = [...otp];

        // If multiple digits typed/autofilled into a single box
        if (digitsOnly.length > 1) {
            const pastedDigits = digitsOnly.slice(0, length - index).split("");
            pastedDigits.forEach((digit, i) => {
                if (index + i < length) {
                    newOtp[index + i] = digit;
                }
            });
            updateOtp(newOtp);

            const nextFocusIndex = Math.min(index + pastedDigits.length, length - 1);
            inputRefs.current[nextFocusIndex]?.focus();
            return;
        }

        // Single digit input
        newOtp[index] = digitsOnly.slice(-1);
        updateOtp(newOtp);

        // Auto-advance focus to next field
        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            if (!otp[index] && index > 0) {
                // Empty slot: clear previous box and focus it
                const newOtp = [...otp];
                newOtp[index - 1] = "";
                updateOtp(newOtp);
                inputRefs.current[index - 1]?.focus();
            } else {
                // Non-empty slot: clear current value
                const newOtp = [...otp];
                newOtp[index] = "";
                updateOtp(newOtp);
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < length - 1) {
            e.preventDefault();
            inputRefs.current[index + 1]?.focus();
        } else if (e.key === "Delete") {
            const newOtp = [...otp];
            newOtp[index] = "";
            updateOtp(newOtp);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text");
        const digits = pastedData.replace(/\D/g, "").slice(0, length).split("");

        if (digits.length === 0) return;

        const newOtp = Array.from({ length }, (_, i) => digits[i] || "");
        updateOtp(newOtp);

        // Focus last filled digit or final input
        const targetIndex = Math.min(digits.length, length - 1);
        inputRefs.current[targetIndex]?.focus();
    };

    const handleFocus = (index: number) => {
        // Select text when focused so re-typing overwrites existing value
        inputRefs.current[index]?.select();
    };

    return (
        <div className={cn("flex items-center justify-center gap-2", className)}>
            {otp.map((digit, index) => (
                <input
                    key={index}
                    ref={(el) => {
                        inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="\d*"
                    maxLength={1}
                    autoComplete="one-time-code"
                    aria-label={`Digit ${index + 1} of ${length}`}
                    value={digit}
                    disabled={disabled}
                    onChange={(e) => handleChange(index, e)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    onFocus={() => handleFocus(index)}
                    className={cn(
                        "w-10 h-12 text-center text-xl font-bold bg-background text-foreground border rounded-lg shadow-sm transition-all outline-none",
                        "focus:border-primary focus:ring-2 focus:ring-primary/20",
                        error
                            ? "border-destructive text-destructive focus:border-destructive focus:ring-destructive/20"
                            : "border-input",
                        disabled && "opacity-50 cursor-not-allowed bg-muted"
                    )}
                />
            ))}
        </div>
    );
}