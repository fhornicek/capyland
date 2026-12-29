// ── Databáze ─────────────────────────────────────────────────────────────────
// Jediné místo, které ví o Firebase. Až bude potřeba vlastní server, stačí vyměnit tenhle soubor.
// ponytail: všichni jsou na jednom ostrově a zdarma se jich vejde 100 najednou, pak přidat další ostrovy
import { initializeApp } from 'firebase/app'
import { initializeAuth, browserLocalPersistence, signInAnonymously } from 'firebase/auth'
import { getDatabase, ref, push, set, update, onDisconnect, onValue, onChildAdded, onChildChanged, onChildRemoved } from 'firebase/database'
import { config } from './config.js'

// whole() vrátí celý můj záznam, on = { join(id, p), change(id, p), leave(id), line(spojeno), fail(chyba) }.
// Vrátí funkci, která pošle změny.
export async function connect(whole, on) {
  const app = initializeApp(config)
  const auth = initializeAuth(app, { persistence: browserLocalPersistence }), db = getDatabase(app)
  const { user } = await signInAnonymously(auth)
  const all = ref(db, 'islands/capyland'), mine = push(all) // záznam patří oknu, ne účtu, takže jde hrát i ve dvou oknech vedle sebe
  const others = f => s => { if (s.key !== mine.key) f(s.key, s.val()) }
  onChildAdded(all, others(on.join), on.fail)
  onChildChanged(all, others(on.change), on.fail)
  onChildRemoved(all, others(on.leave), on.fail)
  onValue(ref(db, '.info/connected'), async s => { // poprvé i po každém výpadku
    if (!s.val()) return on.line(false)
    try {
      await onDisconnect(mine).remove() // nejdřív úklid: po zavření okna kapybara zmizí
      await set(mine, { uid: user.uid, ...whole() })
      on.line(true)
    } catch (e) { on.fail(e) }
  })
  return changes => update(mine, changes).catch(on.fail)
}
