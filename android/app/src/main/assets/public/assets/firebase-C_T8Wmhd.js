import { P as initializeApp, S as GoogleAuthProvider, T as getAuth, b as getFirestore, n as getStorage, s as getDocFromServer, y as doc } from "./vendor-firebase-DHUIBZzk.js";
var firebase_applet_config_default = {
	projectId: "instant-impulse-qdrm3",
	appId: "1:704749952302:web:0665ed0437123d0f75aebf",
	apiKey: "AIzaSyBConnjc7gwArx8rDp0U2k4RsBW8ikjeqo",
	authDomain: "instant-impulse-qdrm3.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-89b899ef-987f-4dab-a090-734fa25a177d",
	storageBucket: "instant-impulse-qdrm3.firebasestorage.app",
	messagingSenderId: "704749952302",
	measurementId: "",
	oAuthClientId: "704749952302-3ui1r4rkjfg63dhhsme4ckpu1v4rh4hp.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// src/lib/firebase.ts
var app = initializeApp(firebase_applet_config_default);
var db = getFirestore(app, firebase_applet_config_default.firestoreDatabaseId);
var auth = getAuth(app);
var storage = getStorage(app);
var googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
var OperationType = {
	CREATE: "create",
	UPDATE: "update",
	DELETE: "delete",
	LIST: "list",
	GET: "get",
	WRITE: "write"
};
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerIds: auth.currentUser?.providerData?.map((provider) => provider.providerId).filter((id) => Boolean(id)) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error:", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
	try {
		await getDocFromServer(doc(db, "test", "connection"));
		return true;
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) {
			console.error("Please check your Firebase configuration — Firestore client is offline.");
			return false;
		}
		return true;
	}
}
testConnection();
export { handleFirestoreError as a, googleProvider as i, auth as n, storage as o, db as r, OperationType as t };
