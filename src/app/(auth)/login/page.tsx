import { AuthForm } from "@/components/auth/auth-form";
import { login } from "@/lib/actions/auth";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return <AuthForm mode="login" action={login} />;
}
