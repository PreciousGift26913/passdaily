type Provider = "google" | "microsoft" | "yahoo";

export default function ProviderBrandIcon({provider}:{provider:Provider}) {
  return <span className="auth-provider-brand" aria-hidden="true">
    {provider === "microsoft"
      ? <span className="auth-provider-microsoft"><i/><i/><i/><i/></span>
      : <img className={`auth-brand-image auth-brand-${provider}`} src={provider === "yahoo" ? "/brands/yahoo-color.png" : "/brands/google.png"} alt="" width={provider === "yahoo" ? 46 : 20} height={provider === "yahoo" ? 14 : 20}/>}
  </span>;
}
