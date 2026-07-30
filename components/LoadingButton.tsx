"use client";

import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingButtonProps
    extends Omit<ButtonProps, "type" | "disabled"> {
    isLoading?: boolean;
    loadingText?: React.ReactNode;
    icon?: React.ReactNode;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
}

const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
    (
        {
            children,
            className,
            isLoading = false,
            loadingText,
            icon,
            disabled,
            type = "button",
            ...props
        },
        ref
    ) => {
        return (
            <Button
                ref={ref}
                type={type}
                disabled={disabled || isLoading}
                aria-disabled={disabled || isLoading}
                className={cn("relative transition-all select-none", className)}
                {...props}
            >
                {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-current" />
                        {loadingText ? <span>{loadingText}</span> : <span>{children}</span>}
                    </div>
                ) : (
                    <div className="flex items-center justify-center gap-2">
                        {icon && <span className="inline-flex shrink-0">{icon}</span>}
                        {children}
                    </div>
                )}
            </Button>
        );
    }
);

LoadingButton.displayName = "LoadingButton";

export default LoadingButton;