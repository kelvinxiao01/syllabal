import Image from "next/image";
import { SignInForm } from "@/components/auth/sign-in-form";
import { BRAND } from "@/lib/constants";

export const metadata = {
  title: `Sign In - ${BRAND.name}`,
  description: "Sign in to your Syllabal account",
};

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
      <div className="mb-8 flex flex-col items-center">
        <Image
          src="/logo.svg"
          alt={BRAND.name}
          width={200}
          height={60}
          priority
        />
        <p className="mt-4 text-zinc-600">
          Practice languages with AI conversation
        </p>
      </div>
      <SignInForm />
    </main>
  );
}
