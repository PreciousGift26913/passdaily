# Apple sign-in (prepared, disabled)
No Apple membership has been purchased or enabled. Keep NEXT_PUBLIC_APPLE_SIGN_IN absent or false until the owner has an active Apple Developer Program membership and has completed Firebase configuration.

- Configure Sign in with Apple in Apple's developer portal, including a Services ID, associated App ID and Return URL https://pass-daily.firebaseapp.com/__/auth/handler.
- Configure Apple in Firebase Authentication > Sign-in method using the Service ID, Apple Team ID, Key ID and private key. Put private key directly into Firebase, never into client code or Git.
- Configure the Apple private email relay for the existing Firebase sender and the verified Resend sending domain before allowing mail to anonymous Apple email addresses.
- Review Apple's requirements for anonymized identities; do not silently link Apple relay identities to another provider. The application supports Apple sign-in, not automatic linking.
- Set NEXT_PUBLIC_APPLE_SIGN_IN=true in Vercel Production and redeploy only when Firebase and Apple are configured. Test new Apple sign-in, returning user and hide-my-email behavior.
- Google, Microsoft, Yahoo, password login and existing accounts remain unchanged.

Official documentation: https://firebase.google.com/docs/auth/web/apple
