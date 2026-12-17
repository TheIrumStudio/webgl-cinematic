// [cut time, start pose, end pose]. Each camera pose is an equal length vector.
export function poseAt(shots, end, time) {
  const i = Math.max(0, shots.findLastIndex(([at]) => time >= at))
  const [at, from, to] = shots[i]
  const u = Math.min(1, Math.max(0, (time-at) / ((shots[i+1]?.[0] ?? end)-at)))
  const mix = .65*u + .35*u*u*(3-2*u)
  return from.map((v,j) => v + (to[j]-v)*mix)
}
