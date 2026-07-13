import { Button } from './components/Button/Button'

function App() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
      <h1>ui</h1>
      <Button onClick={() => alert('clicked')}>Click me</Button>
    </main>
  )
}

export default App
