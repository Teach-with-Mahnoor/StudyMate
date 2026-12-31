export interface TimerOutput { elapsed: number; remaining: number; phaseEnded: boolean }
export interface TimerStrategy { executeTick(elapsed: number, remaining: number): TimerOutput }

export class StandardTimerStrategy implements TimerStrategy {
  executeTick(elapsed: number, remaining: number) { return { elapsed: elapsed + 1, remaining, phaseEnded: false } }
}
export class PomodoroTimerStrategy implements TimerStrategy {
  executeTick(elapsed: number, remaining: number) { return { elapsed: elapsed + 1, remaining: remaining - 1, phaseEnded: remaining <= 1 } }
}
export const FOCUS = 25 * 60
export const BREAK = 5 * 60

export class TimerSessionManager {
  elapsedSeconds = 0
  remainingSeconds = FOCUS
  isRunning = false
  isBreak = false
  private lastTick = 0
  private strategy: TimerStrategy = new StandardTimerStrategy()

  constructor(private onStudied: (seconds: number) => void) {}
  setStrategy(strategy: TimerStrategy) { this.stop(); this.strategy = strategy }
  get isPomodoro() { return this.strategy instanceof PomodoroTimerStrategy }
  start() { this.isRunning = true; this.lastTick = Date.now() }
  pause() { this.updateTick(); this.isRunning = false }
  resume() { this.start() }
  stop() {
    this.updateTick()
    if (!this.isBreak && this.elapsedSeconds > 0) this.onStudied(this.elapsedSeconds)
    this.isRunning = false; this.isBreak = false
    this.elapsedSeconds = 0; this.remainingSeconds = FOCUS
  }
  // Counts real seconds, so a background tab does not lose time.
  updateTick() {
    if (!this.isRunning) return
    while (Date.now() - this.lastTick >= 1000) {
      this.lastTick += 1000
      const out = this.strategy.executeTick(this.elapsedSeconds, this.remainingSeconds)
      this.elapsedSeconds = out.elapsed
      this.remainingSeconds = out.remaining
      if (out.phaseEnded) {
        if (!this.isBreak) this.onStudied(this.elapsedSeconds)
        this.isBreak = !this.isBreak
        this.elapsedSeconds = 0
        this.remainingSeconds = this.isBreak ? BREAK : FOCUS
        this.isRunning = false // student starts the next phase
        return
      }
    }
  }
  snapshot() {
    return { elapsed: this.elapsedSeconds, remaining: this.remainingSeconds, running: this.isRunning, isBreak: this.isBreak, pomodoro: this.isPomodoro, lastTick: this.lastTick }
  }
  restore(s: ReturnType<TimerSessionManager['snapshot']>) {
    this.strategy = s.pomodoro ? new PomodoroTimerStrategy() : new StandardTimerStrategy()
    this.elapsedSeconds = s.elapsed; this.remainingSeconds = s.remaining
    this.isBreak = s.isBreak; this.lastTick = s.lastTick
    this.isRunning = s.running
  }
}
