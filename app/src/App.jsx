import { useState } from 'react'
import { Sprout, TreePine } from 'lucide-react'
import StartChallenge from '@/screens/StartChallenge'
import Today from '@/screens/Today'
import Forest from '@/screens/Forest'
import YourData from '@/screens/YourData'
import { useStore, useToday } from '@/state/useStore'

export default function App() {
  const today = useToday()
  const store = useStore()
  const [screen, setScreen] = useState('today') // 'today' | 'start' | 'forest' | 'data'

  const startAndGoBack = (preset, opts) => {
    const r = store.start(preset, today, opts)
    if (r.ok) setScreen('today')
    return r
  }

  return (
    <>
      <main className="mx-auto max-w-md p-[18px] pb-24">
        {screen === 'start' && (
          <StartChallenge challenges={store.challenges} today={today} onStart={startAndGoBack} onBack={() => setScreen('today')} />
        )}
        {screen === 'today' && (
          <Today
            challenges={store.challenges}
            today={today}
            update={store.update}
            onAdd={() => setScreen('start')}
            onOpenForest={() => setScreen('forest')}
            onOpenData={() => setScreen('data')}
          />
        )}
        {screen === 'forest' && <Forest challenges={store.challenges} today={today} />}
        {screen === 'data' && (
          <YourData state={store.state} today={today} onRestore={store.replaceAll} onBack={() => setScreen('today')} />
        )}
      </main>
      {(screen === 'today' || screen === 'forest') && <Tabs current={screen} onChange={setScreen} />}
    </>
  )
}

function Tabs({ current, onChange }) {
  const tab = (id, label, Icon) => (
    <button
      type="button"
      aria-current={current === id ? 'page' : undefined}
      onClick={() => onChange(id)}
      className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 font-heading text-[12px] text-muted-foreground aria-[current=page]:text-saved"
    >
      <Icon strokeWidth={1.8} className="size-5" aria-hidden="true" />
      {label}
    </button>
  )
  return (
    <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 border-t-2 border-dotted border-divider bg-background">
      <div className="mx-auto flex max-w-md">
        {tab('today', 'Today', Sprout)}
        {tab('forest', 'Forest', TreePine)}
      </div>
    </nav>
  )
}
