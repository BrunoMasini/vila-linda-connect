import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { livros } from "@/data/biblia-livros";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/biblia")({
  head: () => ({
    meta: [
      { title: "Bíblia Sagrada — AD Vila Linda" },
      { name: "description", content: "Leia a Bíblia Sagrada nas versões ACF, ARC, NTLH, NVI e KJA." },
    ],
  }),
  component: BibliaPage,
});

const VERSOES = [
  { id: "acf", sigla: "ACF", nome: "Almeida Corrigida Fiel" },
  { id: "arc", sigla: "ARC", nome: "Almeida Revista e Corrigida" },
  { id: "ntlh", sigla: "NTLH", nome: "Nova Tradução na Linguagem de Hoje" },
  { id: "nvi", sigla: "NVI", nome: "Nova Versão Internacional" },
  { id: "kja", sigla: "KJA", nome: "King James Atualizada" },
] as const;
type VersaoId = (typeof VERSOES)[number]["id"];

function BibliaPage() {
  const [livroAbrev, setLivroAbrev] = useState<string | null>(null);
  const [capitulo, setCapitulo] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true);

  const livro = livros.find((l) => l.abrev === livroAbrev) ?? null;
  const [versao, setVersao] = useState<VersaoId>("acf");

  useEffect(() => {
    const salva = window.localStorage.getItem("biblia-versao");
    if (salva && VERSOES.some((v) => v.id === salva)) setVersao(salva as VersaoId);
  }, []);

  const trocarVersao = (v: VersaoId) => {
    setVersao(v);
    window.localStorage.setItem("biblia-versao", v);
  };

  const { data: livroTexto, isFetching, isError } = useQuery({
    queryKey: ["biblia", versao, livroAbrev],
    queryFn: async () => {
      const arquivo = livroAbrev === "jó" ? "job" : livroAbrev!;
      const res = await fetch(`/biblia/${versao}/${arquivo}.json`);
      if (!res.ok) throw new Error("Falha ao carregar o livro");
      return (await res.json()) as string[][];
    },
    enabled: !!livroAbrev,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const dadosCap = livroTexto && capitulo ? livroTexto[capitulo - 1] : undefined;

  const at = livros.filter((l) => l.testamento === "AT");
  const nt = livros.filter((l) => l.testamento === "NT");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Palavra</p>
        <h1 className="mt-2 font-display text-3xl font-black text-white sm:text-4xl">
          Bíblia Sagrada
        </h1>
        <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Versão da Bíblia">
          {VERSOES.map((v) => (
            <button
              key={v.id}
              type="button"
              title={v.nome}
              aria-pressed={versao === v.id}
              onClick={() => trocarVersao(v.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${
                versao === v.id
                  ? "border-gold bg-gold text-[color:var(--navy)]"
                  : "border-white/20 text-white/80 hover:border-gold hover:text-gold"
              }`}
            >
              {v.sigla}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-white/50">{VERSOES.find((v) => v.id === versao)?.nome}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          className={`rounded-xl border border-white/10 bg-[color:var(--card)] ${
            mobileSidebarOpen ? "block" : "hidden"
          } lg:block`}
        >
          <div className="max-h-[70vh] overflow-y-auto p-4">
            <Secao titulo="Antigo Testamento" livros={at} ativo={livroAbrev} onPick={(a) => { setLivroAbrev(a); setCapitulo(null); }} />
            <Secao titulo="Novo Testamento" livros={nt} ativo={livroAbrev} onPick={(a) => { setLivroAbrev(a); setCapitulo(null); }} />
          </div>
        </aside>

        <section className="rounded-xl border border-white/10 bg-[color:var(--card)] p-4 sm:p-6">
          {!livro && (
            <p className="py-16 text-center text-white/60">
              Selecione um livro à esquerda para começar a leitura.
            </p>
          )}

          {livro && !capitulo && (
            <div>
              <button
                type="button"
                onClick={() => { setLivroAbrev(null); setMobileSidebarOpen(true); }}
                className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-gold lg:hidden"
              >
                <ChevronLeft className="h-4 w-4" /> Voltar
              </button>
              <h2 className="font-display text-2xl font-black text-white">{livro.nome}</h2>
              <p className="mt-1 text-sm text-white/60">Escolha o capítulo:</p>
              <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
                {Array.from({ length: livro.capitulos }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setCapitulo(n); setMobileSidebarOpen(false); }}
                    className="aspect-square rounded-md border border-white/10 text-sm font-bold text-white transition hover:border-gold hover:text-gold"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {livro && capitulo && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCapitulo(null)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-gold"
                >
                  <ChevronLeft className="h-4 w-4" /> Capítulos
                </button>
                <h2 className="font-display text-lg font-black text-white sm:text-2xl">
                  {livro.nome} {capitulo}{" "}
                  <span className="text-sm font-bold text-gold">{versao.toUpperCase()}</span>
                </h2>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={capitulo <= 1}
                    onClick={() => setCapitulo(capitulo - 1)}
                    className="rounded-md border border-white/10 px-3 py-1 text-sm font-semibold text-white disabled:opacity-30"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    disabled={capitulo >= livro.capitulos}
                    onClick={() => setCapitulo(capitulo + 1)}
                    className="rounded-md border border-white/10 px-3 py-1 text-sm font-semibold text-white disabled:opacity-30"
                  >
                    ›
                  </button>
                </div>
              </div>

              {isError && <p className="py-12 text-center text-white/60">Não foi possível carregar este capítulo.</p>}
              {isFetching && !dadosCap && <p className="py-12 text-center text-white/60">Carregando...</p>}
              {dadosCap && (
                <article className="prose-biblia max-w-none space-y-3 text-[17px] leading-[1.85] text-white/90">
                  {dadosCap.map((texto, i) => (
                    <p key={i}>
                      <sup className="mr-2 font-bold text-gold">{i + 1}</sup>
                      {texto}
                    </p>
                  ))}
                </article>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Secao({
  titulo,
  livros,
  ativo,
  onPick,
}: {
  titulo: string;
  livros: { abrev: string; nome: string }[];
  ativo: string | null;
  onPick: (abrev: string) => void;
}) {
  return (
    <div className="mb-4">
      <p className="mb-2 px-2 text-xs font-black uppercase tracking-widest text-gold">{titulo}</p>
      <ul className="space-y-0.5">
        {livros.map((l) => (
          <li key={l.abrev}>
            <button
              type="button"
              onClick={() => onPick(l.abrev)}
              className={`w-full rounded-md px-3 py-1.5 text-left text-sm transition ${
                ativo === l.abrev
                  ? "bg-gold font-bold text-[color:var(--navy)]"
                  : "text-white/85 hover:bg-white/5"
              }`}
            >
              {l.nome}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
