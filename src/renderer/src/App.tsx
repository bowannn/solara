import { AppLayout } from '@renderer/components/layout/AppLayout'
import { usePlaybackTicker } from '@renderer/hooks/usePlaybackTicker'

function App(): React.JSX.Element {
  // Mientras no hay audio real (semana 3), simulamos el avance de la canción.
  usePlaybackTicker()

  return <AppLayout />
}

export default App
