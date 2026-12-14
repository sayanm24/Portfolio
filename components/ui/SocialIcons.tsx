import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { site } from "@/data/site";

export const socialLinks = [
  { id: "github", label: "GitHub", href: site.socials.github, Icon: FaGithub },
  { id: "linkedin", label: "LinkedIn", href: site.socials.linkedin, Icon: FaLinkedinIn },
  { id: "instagram", label: "Instagram", href: site.socials.instagram, Icon: FaInstagram },
].filter((s) => Boolean(s.href));

export function SocialIcons({
  className = "",
  size = "md",
  only,
}: {
  className?: string;
  size?: "sm" | "md";
  only?: string[];
}) {
  const links = only ? socialLinks.filter((s) => only.includes(s.id)) : socialLinks;
  const box = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <ul className={`flex items-center gap-2 ${className}`}>
      {links.map(({ id, label, href, Icon }) => (
        <li key={id}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className={`${box} grid place-items-center rounded-full border border-line text-beige transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-cream`}
          >
            <Icon className="h-[0.95rem] w-[0.95rem]" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
