# Parent integration contract

Runtime config: `public/cloud-config.json` (parent-owned), fetched at `import.meta.env.BASE_URL + 'cloud-config.json'`; plain Firebase web config object `{apiKey, authDomain, projectId, appId, messagingSenderId?, storageBucket?}`. Required nonempty strings: apiKey, authDomain, projectId, appId. No service account or private credentials.

Firestore document path: `users/{uid}/progress/{characterId}`.
Exactly four fields written on every answer via `setDoc(ref, fields, {merge:true})`:
- `attempts`: `increment(1)` integer, resulting >= 1
- `correct`: `increment(isCorrect ? 1 : 0)` integer, resulting >= 0 and <= attempts
- `lastCorrect`: boolean (latest answered question result)
- `lastReviewed`: `serverTimestamp()` (timestamp)

No email field and no additional metadata fields in progress documents. Reads via collection onSnapshot with includeMetadataChanges. IDs e.g. `hiragana-a`, `katakana-kya`, `hiragana-ji-d`; 208 IDs total (104/script). Client permits only verified Google email `cscscs62066206@gmail.com`; server rules must independently enforce uid + verified owner email. Cloud counters change only by +1 attempts / +0 or +1 correct per answer. No importing or writing guest historical counts to Firestore.

Local cache per uid and separate guest namespace. Guest progress is exportable but deliberately not silently merged into account progress. Local data is not evidence of a cloud save.
