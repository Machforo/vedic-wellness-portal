import { Award, BookOpen, Briefcase, Building2, FileText, Gavel, Globe, GraduationCap, Heart, Leaf, Lightbulb, Microscope, Monitor, Scale, Shield, Star, Target, Trophy, Users, Wifi, type LucideIcon } from "lucide-react";
import { isValidElement, type ElementType } from "react";

const ICONS: Record<string, LucideIcon> = { Award, BookOpen, Briefcase, Building2, FileText, Gavel, Globe, GraduationCap, Heart, Leaf, Lightbulb, Microscope, Monitor, Scale, Shield, Star, Target, Trophy, Users, Wifi };

/** Items added in the admin panel may have no icon, or only its name. Always returns one that can be drawn. */
export function resolveIcon(icon: unknown): ElementType {
  if (typeof icon === "string") return ICONS[icon.trim()] || Star;
  return icon && !isValidElement(icon) ? (icon as ElementType) : Star;
}
