import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { GoogleSignIn } from "@/components/google-sign-in";

async function LoginPageContent(props: PageProps<"/giris">) {
  const { hata } = await props.searchParams;
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center gap-6 px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">HyperTube</h1>
        <p className="mt-1 text-sm text-zinc-400">Kendini geliştirmeye odaklı YouTube deneyimi.</p>
      </div>
      <GoogleSignIn error={hata === "1"} />
    </main>
  );
}

export default function LoginPage(props: PageProps<"/giris">) {
  return (
    <Suspense fallback={<Loading />}>
      <LoginPageContent {...props} />
    </Suspense>
  );
}