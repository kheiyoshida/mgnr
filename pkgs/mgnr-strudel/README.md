
# MGNR Strudel

Strudel integration of mgnr library

## Setup

in strudel REPL's prebake section
```js
const mgnr = await import('https://unpkg.com/@mgnr/strudel/dist/index.js')
Object.entries(mgnr).forEach(([k,v]) => window[k] = v)
```

## Usage

then in the main editor:
```js
setcpm(120/4)

const scale = makeScale('scale', { key: 'G', range: { min: 48, max: 68 }, pref: 'major' })
const g  = gen('g1',  { scale, sequence: { length: 16, density: 1, division: 16 }, note: { duration: { min: 1, max: 4 } }})
const g2 = gen('g2', { scale, sequence: { length: 10, density: 0.8, division: 8 }, note: {duration: 1 } })

g.mutate({ strategy: 'inPlace', rate: 0.3 })
g2.mutate({ strategy: 'move', rate: 0.3 })

$: stack(g.pat, g2.pat).note().sound("sine")

const sampleScale = makeSampleScale('sampleScale', ['bd', 'hh', 'hh'])
const drums = gen('drums', { scale: sampleScale, sequence: { length: 12, density: 0.33, division: 16 } })
drums.resetNotes()

$: stack(
  drums.pat,
  "<bd hh bd hh>*8"
).sound().bank('TR505').lpf(2000)

```

## Development & Testing

```shell
pnpm dev // start serving the package through localhost:3000
```
then in Strudel REPL:
```js
// prebake
const mgnr = await import('http://localhost:3000/index.js')
Object.entries(mgnr).forEach(([k,v]) => window[k] = v)
```
