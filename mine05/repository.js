import {testing} from './platform.js'

// The test build never reads or writes the player's key.
const key=testing?'oddly.mine.lab.04':'oddly.mine.01'
export const repository={
  load(){return JSON.parse(localStorage.getItem(key))},
  persist(state){localStorage.setItem(key,JSON.stringify(state))}
}
