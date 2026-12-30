"use client";
import React, { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "./ThemeProvider";
import { SessionProvider } from "next-auth/react";
import { LoggerUserSync } from "./LoggerUserSync";
import { ZodErrorMap } from "./ZodErrorMap";
import { QueryProvider } from "./QueryProvider";

interface ProvidersProps {
  children: ReactNode;
}

const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <SessionProvider>
      <LoggerUserSync />
      <ZodErrorMap />
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <Toaster />
        <QueryProvider>{children}</QueryProvider>
      </ThemeProvider>
    </SessionProvider>
  );
};

export default Providers;
