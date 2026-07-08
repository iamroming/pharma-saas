import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api'
import { Settings, DEFAULT_RECEIPT_SETTINGS } from '@/types'
import { useAuth } from './AuthContext'

interface SettingsCtx {
  settings: Settings | null
  reload: () => void
}

const EMPTY_SETTINGS: Settings = {
  id: '',
  business_name: '',
  logo: null,
  currency: 'INR',
  tax_rate: 0,
  phone: null,
  address: null,
  receipt_settings: DEFAULT_RECEIPT_SETTINGS,
}

const Ctx = createContext<SettingsCtx>({
  settings: null,
  reload: () => {},
})

export function SettingsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const { user } = useAuth()

  const load = useCallback(async () => {
    try {
      const res = await apiFetch('/api/settings')
      if (res && res.business_name !== undefined) {
        setSettings(res)
      } else {
        setSettings(EMPTY_SETTINGS)
      }
    } catch (err) {
      console.error('Settings load error:', err)
      setSettings(EMPTY_SETTINGS)
    }
  }, [])

  // Load settings on mount
  useEffect(() => {
    load()
  }, [load])

  // Reload settings when user changes (login/logout)
  useEffect(() => {
    if (user) {
      load()
    } else {
      setSettings(null)
    }
  }, [user, load])

  return (
    <Ctx.Provider
      value={{
        settings,
        reload: load,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useSettings = () => useContext(Ctx)