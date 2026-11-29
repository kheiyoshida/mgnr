
# MGNR Strudel

## Development & Testing

```shell
pnpm dev // start serving the package through localhost:3000
```
then in Strudel REPL:
```js
const mgnr = await import('http://localhost:3000/index.js')

// we need to explicitly parse the raw string as mini notation
$: mini(mgnr.ex1miniString).note()
```
