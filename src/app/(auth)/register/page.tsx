import { AuthForm } from "@/components/auth/auth-form";
import { register } from "@/lib/actions/auth";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return <AuthForm mode="register" action={register} />;
}
