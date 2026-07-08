export default function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 16, md: 24, lg: 40 }[size]
  return (
    <div style={{
      width: s,
      height: s,
      border: '2px solid var(--border)',
      borderTopColor: 'var(--brand)',
      borderRadius: '50%',
      animation: 'spin .6s linear infinite',
    }} />
  )
}
