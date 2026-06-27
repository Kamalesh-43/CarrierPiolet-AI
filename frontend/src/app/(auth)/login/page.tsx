import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Login | AI Road',
  description: 'Sign in to your AI Road account',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <LoginForm />
    </div>
  );
}
