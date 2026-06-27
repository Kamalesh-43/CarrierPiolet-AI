import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Register | AI Road',
  description: 'Create your AI Road account',
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <RegisterForm />
    </div>
  );
}
