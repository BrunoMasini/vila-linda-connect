import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  type ErrorComponentProps,
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SplashScreen } from "../components/SplashScreen";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-gradient px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-black text-gold">404</h1>
        <h2 className="mt-4 text-xl font-bold text-white">Página não encontrada</h2>
        <p className="mt-2 text-sm text-white/70">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-gold px-5 py-2.5 text-sm font-bold text-[color:var(--navy)] transition hover:opacity-90"
          >
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-gradient px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-bold text-white">Esta página não carregou</h1>
        <p className="mt-2 text-sm text-white/70">
          Algo deu errado. Tente recarregar ou volte para o início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-gold px-4 py-2 text-sm font-bold text-[color:var(--navy)]"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-white/30 bg-transparent px-4 py-2 text-sm font-semibold text-white"
          >
            Ir para o início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AD Vila Linda — Assembleia de Deus" },
      {
        name: "description",
        content:
          "Igreja Assembleia de Deus — Ministério Vila Linda. Cultos, eventos, liderança, Bíblia e contato.",
      },
      { name: "theme-color", content: "#0D233A" },
      { property: "og:title", content: "AD Vila Linda — Assembleia de Deus" },
      { property: "og:description", content: "Vila Linda Digital is a church website with a public-facing portal and an admin CMS." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "AD Vila Linda — Assembleia de Deus" },
      { name: "description", content: "Vila Linda Digital is a church website with a public-facing portal and an admin CMS." },
      { name: "twitter:description", content: "Vila Linda Digital is a church website with a public-facing portal and an admin CMS." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/801bb9df-e7e2-446d-b797-fc458adcf661/id-preview-ea7ff950--dafe8f68-aeb0-4b8c-b34d-47f7ca74d389.lovable.app-1782171710537.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/801bb9df-e7e2-446d-b797-fc458adcf661/id-preview-ea7ff950--dafe8f68-aeb0-4b8c-b34d-47f7ca74d389.lovable.app-1782171710537.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <SplashScreen />
      <div className="flex min-h-screen flex-col bg-navy-gradient">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <Toaster richColors theme="dark" />
    </QueryClientProvider>
  );
}
