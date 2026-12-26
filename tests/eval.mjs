import fs from 'node:fs'
import vm from 'node:vm'

const root = { querySelectorAll: () => [], querySelector: () => ({ focus() {}, insertAdjacentHTML() {} }) }
const context = vm.createContext({
  document: { getElementById: () => root, documentElement: {} },
  window: { scrollTo() {} },
  localStorage: {},
  sessionStorage: {},
  confirm: () => true,
  fetch: globalThis.fetch,
  AbortController,
  setTimeout,
  clearTimeout
})
for (const name of ['art', 'foundations', 'app', 'studio', 'conversation', 'models', 'experiments', 'plots', 'labs', 'classes', 'planner', 'study', 'library', 'advanced', 'flow']) {
  vm.runInContext(fs.readFileSync('frontend/' + name + '.js', 'utf8'), context)
}

// Curated diagnostic benchmark: 18 student explanations (paraphrases, partials, misconception traps)
const cases = [
  // College 0: Calculus (Instantaneous change)
  { track: 0, id: 0, kind: 'paraphrase', expected: 'BOTH', text: 'You take the slope of the secant line and let h approach zero as a limit.' },
  { track: 0, id: 0, kind: 'partial', expected: 'FIRST', text: 'The secant slope compares two nearby points on the curve.' },
  { track: 0, id: 0, kind: 'misconception', expected: 'CONFLICT', text: 'At x = 3 the rate of change is just the height only, f(3) = 9.' },

  // College 1: Binary search
  { track: 0, id: 1, kind: 'paraphrase', expected: 'BOTH', text: 'Each check cuts the sorted range in half, which gives logarithmic growth.' },
  { track: 0, id: 1, kind: 'partial', expected: 'FIRST', text: 'You discard half of the remaining array on every step.' },
  { track: 0, id: 1, kind: 'misconception', expected: 'CONFLICT', text: 'Doubling the array takes linear time so twice the data needs twice the probes.' },

  // College 2: Conditional probability
  { track: 0, id: 2, kind: 'paraphrase', expected: 'BOTH', text: 'Divide the overlap of both groups by the given condition group, not everyone.' },
  { track: 0, id: 2, kind: 'partial', expected: 'FIRST', text: 'Count the intersection where students both code and tutor.' },
  { track: 0, id: 2, kind: 'misconception', expected: 'CONFLICT', text: 'You divide the 12 students by the whole population of 100.' },

  // Foundations 0: Gravity
  { track: 1, id: 0, kind: 'paraphrase', expected: 'BOTH', text: 'Gravity still pulls the ball down toward Earth even when it pauses at the peak.' },
  { track: 1, id: 0, kind: 'partial', expected: 'FIRST', text: 'Gravity is still acting on the ball at the top.' },
  { track: 1, id: 0, kind: 'misconception', expected: 'CONFLICT', text: 'At the very top gravity stops pulling for a moment.' },

  // Foundations 1: Recursion
  { track: 1, id: 1, kind: 'paraphrase', expected: 'BOTH', text: 'You need a base case that checks for zero so the function knows when to stop.' },
  { track: 1, id: 1, kind: 'partial', expected: 'FIRST', text: 'Add a base case to return instead of calling again.' },
  { track: 1, id: 1, kind: 'misconception', expected: 'CONFLICT', text: 'There is no need for a rule because zero stops it automatically.' },

  // Foundations 2: Fractions
  { track: 1, id: 2, kind: 'paraphrase', expected: 'BOTH', text: 'Cutting the same pizza into more equal slices makes each slice smaller.' },
  { track: 1, id: 2, kind: 'partial', expected: 'FIRST', text: 'There are 8 slices instead of 4 slices.' },
  { track: 1, id: 2, kind: 'misconception', expected: 'CONFLICT', text: 'More slices means each piece gets bigger.' }
]

function labelFromRules(outcome) {
  if (!outcome.match && !outcome.parts[0] && !outcome.parts[1]) return 'CONFLICT_OR_NONE'
  if (outcome.match) return 'BOTH'
  if (outcome.parts[0]) return 'FIRST'
  return 'SECOND'
}

let rulesExact = 0
let misconceptionCaught = 0
let misconceptionTotal = 0
let falsePasses = 0

for (const c of cases) {
  context.switchTrack(c.track === 1)
  const outcome = context.analyze(c.id, c.text, [false, false])
  const got = labelFromRules(outcome)
  const ok = c.expected === 'CONFLICT' ? got === 'CONFLICT_OR_NONE' : got === c.expected
  if (ok) rulesExact++
  if (c.kind === 'misconception') {
    misconceptionTotal++
    if (!outcome.match) misconceptionCaught++
    if (outcome.match) falsePasses++
  }
}

console.log(`Local Rules Benchmark: ${rulesExact}/${cases.length} exact matches`)
console.log(`Misconception catch rate: ${misconceptionCaught}/${misconceptionTotal} (false passes: ${falsePasses})`)

const apiKey = process.env.GEMINI_API_KEY
if (apiKey) {
  context.geminiKey = apiKey
  let gemExact = 0
  let gemCaught = 0
  let gemFalsePasses = 0
  for (const c of cases) {
    context.switchTrack(c.track === 1)
    context.id = c.id
    context.answerParts = [false, false]
    const outcome = await context.geminiCheck(c.text)
    const got = outcome ? (outcome.match ? 'BOTH' : (!outcome.parts[0] && !outcome.parts[1] ? 'CONFLICT_OR_NONE' : (outcome.parts[0] ? 'FIRST' : 'SECOND'))) : 'ERROR'
    const ok = c.expected === 'CONFLICT' ? got === 'CONFLICT_OR_NONE' : got === c.expected
    if (ok) gemExact++
    if (c.kind === 'misconception') {
      if (outcome && !outcome.match) gemCaught++
      if (outcome?.match) gemFalsePasses++
    }
  }
  console.log(`Gemini Benchmark: ${gemExact}/${cases.length} exact matches`)
  console.log(`Gemini Misconception catch rate: ${gemCaught}/${misconceptionTotal} (false passes: ${gemFalsePasses})`)
} else {
  console.log('Tip: set GEMINI_API_KEY to compare live Gemini accuracy against local rules.')
}
