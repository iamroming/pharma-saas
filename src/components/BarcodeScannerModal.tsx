import { useEffect, useRef, useState } from 'react'
import { Camera, X, ScanBarcode, Keyboard } from 'lucide-react'
import Modal from './Modal'

interface Props {
  open: boolean
  onClose: () => void
  onScan: (barcode: string) => void
}

export default function BarcodeScannerModal({ open, onClose, onScan }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<BarcodeDetector | null>(null)
  const animFrameRef = useRef<number>(0)
  const [error, setError] = useState('')
  const [manualMode, setManualMode] = useState(false)
  const [manualValue, setManualValue] = useState('')
  const manualInputRef = useRef<HTMLInputElement>(null)
  const [scanning, setScanning] = useState(false)

  useEffect(() => {
    if (!open) {
      stopCamera()
      setManualMode(false)
      setManualValue('')
      setError('')
      setScanning(false)
      return
    }
    if (!manualMode) {
      startCamera()
    }
  }, [open, manualMode])

  async function startCamera() {
    setError('')
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setManualMode(true)
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      if ('BarcodeDetector' in window) {
        const formats = await BarcodeDetector.getSupportedFormats?.() ?? ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code']
        detectorRef.current = new BarcodeDetector({ formats })
        setScanning(true)
        scanLoop()
      } else {
        setManualMode(true)
      }
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError('Camera permission denied. Use manual entry instead.')
      } else {
        setError('Could not access camera. Use manual entry instead.')
      }
      setManualMode(true)
    }
  }

  function scanLoop() {
    if (!detectorRef.current || !videoRef.current) return
    const detect = async () => {
      if (!detectorRef.current || !videoRef.current || videoRef.current.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(detect)
        return
      }
      try {
        const barcodes = await detectorRef.current.detect(videoRef.current)
        if (barcodes.length > 0) {
          const val = barcodes[0].rawValue?.trim()
          if (val) {
            onScan(val)
            onClose()
            return
          }
        }
      } catch {}
      animFrameRef.current = requestAnimationFrame(detect)
    }
    animFrameRef.current = requestAnimationFrame(detect)
  }

  function stopCamera() {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    detectorRef.current = null
  }

  function handleManualSubmit() {
    const val = manualValue.trim()
    if (val) {
      onScan(val)
      onClose()
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Scan Barcode" size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        {error && (
          <div style={{ width: '100%', padding: '8px 12px', background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 8, fontSize: 13, color: '#92400E' }}>
            {error}
          </div>
        )}

        {!manualMode ? (
          <>
            {/* Camera viewfinder */}
            <div style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '4/3',
              borderRadius: 12,
              overflow: 'hidden',
              background: '#000',
            }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* Scan line overlay */}
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                <div style={{
                  width: '70%',
                  height: 2,
                  background: 'var(--brand)',
                  boxShadow: '0 0 8px var(--brand)',
                  animation: 'scanPulse 2s ease-in-out infinite',
                }} />
              </div>
              {/* Corner brackets */}
              {[
                { top: 16, left: 16 },
                { top: 16, right: 16 },
                { bottom: 16, left: 16 },
                { bottom: 16, right: 16 },
              ].map((pos, i) => (
                <div key={i} style={{
                  position: 'absolute',
                  ...pos,
                  width: 24,
                  height: 24,
                  borderColor: '#fff',
                  borderStyle: 'solid',
                  borderWidth: 0,
                  ...(i === 0 ? { borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 } : {}),
                  ...(i === 1 ? { borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 } : {}),
                  ...(i === 2 ? { borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 } : {}),
                  ...(i === 3 ? { borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 } : {}),
                } as React.CSSProperties} />
              ))}
            </div>

            <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
              Point your camera at a barcode
            </p>

            <button
              type="button"
              onClick={() => { stopCamera(); setManualMode(true) }}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 13, fontWeight: 600, color: 'var(--brand)',
                background: 'none', border: 'none', cursor: 'pointer',
              }}
            >
              <Keyboard size={14} /> Enter manually
            </button>
          </>
        ) : (
          <>
            {/* Manual entry */}
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--brand-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ScanBarcode size={28} style={{ color: 'var(--brand)' }} />
            </div>
            <p style={{ fontSize: 14, color: 'var(--ink)', fontWeight: 600 }}>Enter barcode manually</p>
            <div style={{ display: 'flex', gap: 8, width: '100%' }}>
              <input
                ref={manualInputRef}
                autoFocus
                className="input"
                value={manualValue}
                onChange={e => setManualValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleManualSubmit() }}
                placeholder="Type or scan barcode number..."
                style={{ flex: 1, fontFamily: 'monospace', fontSize: 16, letterSpacing: 1 }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, width: '100%' }}>
              <button
                type="button"
                onClick={() => { setManualMode(false) }}
                className="btn btn-secondary"
                style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Camera size={14} /> Back to camera
              </button>
              <button
                type="button"
                onClick={handleManualSubmit}
                disabled={!manualValue.trim()}
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Submit
              </button>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
        >
          Cancel
        </button>
      </div>

      <style>{`
        @keyframes scanPulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </Modal>
  )
}
