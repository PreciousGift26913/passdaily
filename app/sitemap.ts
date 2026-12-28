import { DISCIPLESHIP_ENABLED } from "../lib/feature-flags";
import type { MetadataRoute } from "next";
import { SITE_URL } from "./seo";
import { journeyPlans } from "./the-word/journey-plans";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/","/bible","/daily-verse","/lexicon","/install","/discipleship/eternity","/discipleship/maturity","/discipleship/disciples","/the-word","/the-word/old-testament-journey","/discipleship","/discipleship/christ","/discipleship/doctrine","/discipleship/foundational-doctrines","/discipleship/holy-spirit","/discipleship/knowing-god","/discipleship/spiritual-formation","/discipleship/spiritual-life"];
  return [...paths.filter(path => DISCIPLESHIP_ENABLED || !path.startsWith("/discipleship")), ...journeyPlans.map(plan => "/the-word/plans/" + plan.id)].map(path => ({url: new URL(path, SITE_URL).toString()}));
}
