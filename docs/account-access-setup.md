# PASS Daily account access setup

Existing Firebase email/password accounts and UID-linked progress are unchanged. The new Google sign-in and password reset flows use Firebase Authentication. No Firestore rule change is needed.

## Google sign-in
1. Open Firebase project pass-daily, Authentication > Sign-in method > Google.
2. Enable Google, select a project support email and save.
3. Under Authentication > Settings > Authorized domains confirm the main and stable preview domains are authorized (no protocol or path).
4. Test with a non-director Gmail address in a private browser. Confirm account profile and progress. To preserve existing accounts when Firebase reports a provider conflict, sign in by the original method and connect Google under My Growth > Connected Sign-in Methods. A provider already attached to a different account cannot be automatically merged.

## Microsoft sign-in (optional; not visible until configured)
1. In Microsoft Entra app registrations create a web app registration supporting personal Microsoft accounts (and organizational accounts if desired).
2. Register the Firebase OAuth callback shown on Firebase's Microsoft provider setup screen as the Web redirect URI, typically https://pass-daily.firebaseapp.com/__/auth/handler.
3. Create a client secret and copy its **value** into the Firebase Microsoft provider setup (not into GitHub or NEXT_PUBLIC variables). Add the application/client ID and enable/save the provider.
4. In Vercel add NEXT_PUBLIC_MICROSOFT_SIGN_IN=true to the platform-foundation Preview environment and redeploy; enable for Production separately when appropriate.
5. Test with a new personal Outlook/Hotmail account and an existing account using the original sign-in method plus Connect Microsoft. If Firebase does not mark the email verified, the app will request verification; it never treats a provider name as proof of verification.

## Password recovery and verification
- Sign in > Forgot Password? requests a Firebase password reset email. Response is deliberately generic to avoid revealing whether an address is registered. Test with a known account.
- Unverified users can reload the verification screen, request a link explicitly, and check verification. A one-minute UI cooldown limits accidental repeated requests; Firebase still enforces its own server limits.
- Firebase's hosted email verification and password reset templates remain configured in Authentication > Templates. This update does not guarantee email delivery to every provider.
- Popup-based social sign-in requires browser popups; a blocked or closed popup shows a recovery message. No role, director access or group assignment is automatically granted to a social sign-in user.

Official configuration guides:
- https://firebase.google.com/docs/auth/web/google-signin
- https://firebase.google.com/docs/auth/web/microsoft-oauth
- https://firebase.google.com/docs/auth/web/manage-users
