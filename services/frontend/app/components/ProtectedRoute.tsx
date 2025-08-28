import React from "react";
import { Navigate } from "react-router";
import { AuthProvider, useAuth } from "../lib/auth";

const InnerProtected: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

export const ProtectedAuthRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  return (
    <AuthProvider>
      <InnerProtected>{children}</InnerProtected>
    </AuthProvider>
  );
};
