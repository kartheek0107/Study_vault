// app/auth/register.jsx
import React from 'react';
import { useRouter } from 'expo-router';
import AuthForm from '../../components/AuthForm';
import { register } from '../../utils/auth';

export default function RegisterScreen() {
  const router = useRouter();

  const handleRegister = async (email, password, name) => {
    const user = await register(email, password, name);
    if (user) {
      // Redirect to tabs on successful registration/login
      router.replace('/(tabs)/home');
    }
  };

  return (
    <AuthForm
      title="Register"
      onSubmit={handleRegister}
      isRegistering={true}
      linkText="Already have an account? Login"
      onLinkPress={() => router.push('/auth/login')}
    />
  );
}