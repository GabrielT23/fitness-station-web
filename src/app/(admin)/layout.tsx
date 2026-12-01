import DrawerMenu from '@/components/menu/DrawerMenu'
import { AppProvider } from '@/hooks'
import React from 'react'

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink antialiased">
      <DrawerMenu />

      <main className="px-4 py-6 sm:px-6 md:ml-64 md:px-10 md:py-10">
        <div className="mx-auto max-w-6xl">
          <AppProvider>
            {children}
          </AppProvider>
        </div>
      </main>
    </div>
  )
}

export default Layout
