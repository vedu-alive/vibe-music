import { useSignIn } from "@clerk/clerk-react";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
    <path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-7.8Z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8Z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" />
  </svg>
);

const SignInOAuthButton = () => {
  const { signIn, isLoaded } = useSignIn();

  const signInWithGoogle = async () => {
    await signIn?.authenticateWithRedirect({
      strategy: "oauth_google",
      redirectUrl: "/sso-callback",
      redirectUrlComplete: "/auth-callback",
    });
  };

  if (!isLoaded) return null;

  return (
    <button
      type="button"
      onClick={signInWithGoogle}
      className="inline-flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-white px-5 text-sm font-semibold text-ink-950 shadow-lg shadow-black/30 transition-all hover:bg-stone-100 active:scale-[0.97]"
    >
      <GoogleIcon />
      Continue with Google
    </button>
  );
};

export default SignInOAuthButton;
