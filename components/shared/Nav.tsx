/** Fixed top navigation for the home page: logo, two in-page links and the Join button. */
import type { Messages } from "@/i18n";
import Arrow from "./Arrow";

export default function Nav({ messages }: { messages: Messages }) {
  return (
    <nav>
      <img alt={messages.nav.logoAlt} src="/images/orpita.webp" />
      <div className="nl">
        <a href="#games">{messages.nav.games}</a>
        <a href="#story">{messages.nav.story}</a>
      </div>
      <div className="nr">
        <a className="btn sm" href="#join">
          {messages.nav.join}
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
