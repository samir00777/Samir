import { siGithub } from "simple-icons";

export function GithubIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d={siGithub.path} />
    </svg>
  );
}
