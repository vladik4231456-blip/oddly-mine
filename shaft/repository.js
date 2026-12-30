import {testing,preview} from './platform.js'

// The test build never reads or writes the player's storageKey.
const storageKey=preview?'oddly.mine.balance.jan':testing?'oddly.mine.lab.04':'oddly.mine.01'
export const repository={
  load(){return JSON.parse(localStorage.getItem(storageKey))},
  persist(state){localStorage.setItem(storageKey,JSON.stringify(state))}
}
