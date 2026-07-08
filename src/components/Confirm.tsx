import Modal from './Modal'

interface Props {
  open: boolean
  title?: string
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
  danger?: boolean
}

export default function Confirm({ open, title = 'Confirm', message, onConfirm, onCancel, loading, danger }: Props) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p style={{ fontSize: 13, color: 'var(--ink)', marginBottom: 20, lineHeight: 1.5 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button
          className={danger ? 'btn btn-danger' : 'btn btn-primary'}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Confirm'}
        </button>
      </div>
    </Modal>
  )
}
