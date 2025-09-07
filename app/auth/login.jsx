// app/auth/login.jsx
import React from 'react';
import { useRouter } from 'expo-router';
import AuthForm from '../../components/AuthForm';
import { login } from '../../utils/auth';

export default function LoginScreen() {
  const router = useRouter();

  const handleLogin = async (email, password) => {
    console.log("LoginScreen: handleLogin called");
    const user = await login(email, password);
    if (user) {
      console.log("LoginScreen: Login successful, navigating to tabs.");
      // Redirect to tabs on successful login
      router.replace('/(tabs)/home'); // Use replace to prevent going back to login
    } else {
        console.log("LoginScreen: Login failed, staying on login screen.");
        // Error alert is shown by the login function itself
    }
  };

  return (
    <AuthForm
      title="Login"
      onSubmit={handleLogin}
      linkText="Don't have an account? Register"
      onLinkPress={() => router.push('/auth/register')}
    />
  );
}