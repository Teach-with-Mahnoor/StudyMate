import { TimerSessionManager, StandardTimerStrategy, PomodoroTimerStrategy, FOCUS, BREAK } from '../services/TimerSessionManager'

const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':')

export default function TimerPage({ timer, pomodoro, refresh }: { timer: TimerSessionManager; pomodoro: boolean; refresh: () => void }) {
  const act = (action: () => void) => () => { action(); refresh() }
  const mine = timer.isPomodoro === pomodoro
  const begun = mine && (timer.isRunning || timer.elapsedSeconds > 0)
  const seconds = pomodoro ? (mine ? timer.remainingSeconds : FOCUS) : (mine ? timer.elapsedSeconds : 0)
  const start = () => { if (!mine) timer.setStrategy(pomodoro ? new PomodoroTimerStrategy() : new StandardTimerStrategy()); timer.start() }
  return (
    <div className="card text-center max-w-xl mx-auto py-10">
      <h2 className="h2">{pomodoro ? (mine && timer.isBreak ? 'Break time' : 'Focus time') : 'Study session'}</h2>
      <p className="text-6xl sm:text-7xl font-bold tabular-nums my-8">{clock(seconds)}</p>
      {pomodoro && <p className="mb-4">Study {FOCUS / 60} minutes, then take a {BREAK / 60} minute break.</p>}
      <div className="flex justify-center gap-3">
        {!begun && <button className="btn" onClick={act(start)}>{mine && timer.isBreak ? 'Start break' : 'Start'}</button>}
        {begun && <button className="btn" onClick={act(() => (timer.isRunning ? timer.pause() : timer.resume()))}>{timer.isRunning ? 'Pause' : 'Resume'}</button>}
        {mine && (begun || timer.isBreak) && <button className="btn" onClick={act(() => timer.stop())}>Stop</button>}
      </div>
    </div>
  )
}
