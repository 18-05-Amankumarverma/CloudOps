import { SignIn } from "@clerk/nextjs";
import Image from "next/image";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center gap-10 bg-gray-100 p-6">
      <div>
        <Image
          src="/img/data-center.jpg"
          alt="Data Center"
          fill
          priority
        />
      </div>
      {/* Clerk Sign In */}
      <div>
        <SignIn/>
      </div>
    </div>
  );
}