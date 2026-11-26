
# MGNR Strudel



## Development & Testing

```shell
pnpm dev // start serving the package through localhost:3000
```
then in Strudel REPL:
```js
const mgnr = await import('http://localhost:3000/dist/index.js')
```
