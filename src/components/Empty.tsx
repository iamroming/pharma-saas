interface Props {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export default function Empty({ icon, title, description, action }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', textAlign: 'center' }}>
      {icon && <div style={{ color: 'var(--border)', marginBottom: 16 }}>{icon}</div>}
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>{title}</h3>
      {description && <p style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 16, maxWidth: 300 }}>{description}</p>}
      {action}
    </div>
  )
}
