export type SceneState = {
  technology: number
  tool: number
  project: number
  expanded: boolean
  corporate: boolean
  milestone: number
  demo?: boolean
  step: number
  error: boolean
  exploded: boolean
  pressed: number
}
export type StageHandle = {
  update: (data: SceneState) => void
  dispose: () => void
}
export type Motion = {
  eye: import('three').Vector3
  progress: number
  approach: number
  isolated: boolean
}
export type Module3D = {
  group: import('three').Group
  frame: (state: SceneState, time: number, delta: number, motion: Motion) => void
  targets?: import('three').Object3D[]
}
