import type { PropsWithChildren, ReactNode } from 'react'
import { X } from 'lucide-react'

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <header className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</header>
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">✓</div><h3>{title}</h3><p>{text}</p>{action}</div>
}

export function Modal({ title, open, onClose, children }: PropsWithChildren<{ title: string; open: boolean; onClose: () => void }>) {
  if (!open) return null
  return <><div className="modal-backdrop" onClick={onClose} /><section className="modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-button" type="button" onClick={onClose} aria-label="Close"><X size={20} /></button></header><div className="modal-body">{children}</div></section></>
}

export function MetricCard({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return <article className="metric-card"><span>{label}</span><strong style={accent ? { color: accent } : undefined}>{value}</strong></article>
}
