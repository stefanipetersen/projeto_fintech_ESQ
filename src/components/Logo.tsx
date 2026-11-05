// Logo do ESQ: três barras crescentes + nome
export default function Logo({ tamanho = 'text-3xl' }: { tamanho?: string }) {
  return (
    <div className="flex items-center gap-2 text-primaryDark dark:text-primary">
      <svg viewBox="0 0 28 28" className="w-8 h-8" fill="currentColor" aria-hidden="true">
        <rect x="1" y="15" width="7" height="12" rx="2" />
        <rect x="10.5" y="9" width="7" height="18" rx="2" />
        <rect x="20" y="1" width="7" height="26" rx="2" />
      </svg>
      <span className={`${tamanho} font-bold tracking-tight`}>ESQ</span>
    </div>
  )
}
