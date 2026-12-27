// Decorative photography for discovery cards; text and progress remain the accessible content.
// Sized at the CDN and loaded only as a card approaches the viewport.
const photos = {
  "bible": "https://images.unsplash.com/photo-1555763349-9aff11347d68?auto=format&fit=crop&w=720&h=360&q=72",
  "study": "https://images.unsplash.com/photo-1594100513700-659fa01ce822?auto=format&fit=crop&w=720&h=360&q=72",
  "prayer": "https://images.unsplash.com/photo-1729714625765-6ad07c70038e?auto=format&fit=crop&w=720&h=360&q=72",
  "olive": "https://images.unsplash.com/photo-1618100790047-3da47dcd5727?auto=format&fit=crop&w=720&h=360&q=72",
  "desert": "https://images.unsplash.com/photo-1573552924994-e332ce4ac767?auto=format&fit=crop&w=720&h=360&q=72",
  "community": "https://images.unsplash.com/photo-1729089049653-24312fdca908?auto=format&fit=crop&w=720&h=360&q=72",
  "cross": "https://images.unsplash.com/photo-1706003259572-5c2473a5642a?auto=format&fit=crop&w=720&h=360&q=72",
  "river": "https://images.unsplash.com/photo-1722837174160-1b9b555f67db?auto=format&fit=crop&w=720&h=360&q=72",
  "spiritual": "https://images.unsplash.com/photo-1775204653609-61995122d8d2?auto=format&fit=crop&w=720&h=360&q=72",
  "learning": "https://images.unsplash.com/photo-1758613170846-e468188aee84?auto=format&fit=crop&w=720&h=360&q=72"
} as const;
const planPhotos: Record<string, keyof typeof photos> = {
  "bible-in-one-year": "bible",
  "old-testament": "desert",
  "old-testament-canonical": "study",
  "new-testament-chronological": "cross",
  "new-testament-canonical": "bible",
  "proverbs": "olive",
  "psalms-prayer": "prayer",
};
const coursePhotos: Record<string, keyof typeof photos> = {
  "foundations": "bible",
  "knowing-god": "desert",
  "christ": "cross",
  "holy-spirit": "river",
  "doctrines": "study",
  "formation": "olive",
  "spiritual-life": "prayer",
  "eternity": "spiritual",
  "maturity": "learning",
  "disciples": "community",
};
export default function JourneyPhoto({ id, type, className }: { id: string; type:"plan"|"group"|"course"; className?:string }) {
  const key = type === "group" ? "community" : (type === "course" ? coursePhotos[id] : planPhotos[id]) || "bible";
  return <div className={className}><img src={photos[key]} alt="" width={720} height={360} loading="lazy" decoding="async" /></div>;
}
