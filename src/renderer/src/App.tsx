import { useEffect } from 'react'
import { AppLayout } from '@renderer/components/layout/AppLayout'
import { usePlaybackTicker } from '@renderer/hooks/usePlaybackTicker'
import { useLibraryStore } from '@renderer/store/libraryStore'

function App(): React.JSX.Element {
  const init = useLibraryStore((state) => state.init)

  // Carga la biblioteca guardada al abrir la app.
  useEffect(() => {
    void init()
  }, [init])

  // Mientras no hay audio real (v0.3.0), simulamos el avance de la canción.
  usePlaybackTicker()

  return <AppLayout />
}

export default App
