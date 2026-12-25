// Development-only harness. Never part of the production app imports.
import {getAuth,signInWithEmailAndPassword} from 'firebase/auth';
import {getFirestore,doc,getDoc} from 'firebase/firestore';
function guard(){if(!import.meta.env.DEV||import.meta.env.VITE_FIREBASE_EMULATORS!=='true'||!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Emulator harness unavailable');}
export async function emulatorLogin(email,password){guard();return (await signInWithEmailAndPassword(getAuth(),email,password)).user.uid;}
export async function emulatorMeta(name){guard();if(!['game','placement','preferences'].includes(name))throw Error('unsupported emulator document');const auth=getAuth();if(!auth.currentUser)throw Error('not signed in');return (await getDoc(doc(getFirestore(),'users',auth.currentUser.uid,'meta',name))).data();}
export async function emulatorGame(){return emulatorMeta('game');}
