import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

const COPY = {
  en: {
    title: "Legal",
    lead: "Terms of Use, Privacy and the Code of Conduct, in one place.",
    sectionsLabel: "Legal sections",
    terms: "Terms of Use",
    privacy: "Privacy",
    codeOfConduct: "Code of Conduct",
  },
  ar: {
    title: "الشروط والخصوصية",
    lead: "شروط الاستخدام والخصوصية وقواعد السلوك، كلهم في مكان واحد.",
    sectionsLabel: "أقسام الصفحة القانونية",
    terms: "شروط الاستخدام",
    privacy: "الخصوصية",
    codeOfConduct: "قواعد السلوك",
  },
};

/** Legal: Terms, Privacy and Code of Conduct on one page, three anchored sections. */
export default function LegalPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const appCheckEnabled = Boolean(process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY?.trim());
  const t = COPY[locale];
  return (
    <PageShell locale={locale} messages={messages} path="legal/" mainClassName="cp gm privacy-page">
      <PageHero locale={locale} title={t.title}>
        <p>{t.lead}</p>
      </PageHero>
      <div className="wrap privacy-anchors" role="navigation" aria-label={t.sectionsLabel}>
        <a href="#terms">{t.terms}</a>
        <a href="#privacy">{t.privacy}</a>
        <a href="#code-of-conduct">{t.codeOfConduct}</a>
      </div>
      {locale === "ar" ? (
        <>
      <div className="wrap privacy-content" id="terms"><h2>شروط الاستخدام</h2>
          <section><h2>استخدام الموقع</h2>
            <p>الموقع ده بيديره Orpita Community، مجتمع تطوعي لصناعة الألعاب. هو مش جهة مسجلة: المنظمين بيديروه كأفراد، ومفيش حاجة هنا بتعمل شركة أو شراكة.</p>
            <p>تقدر تقرا كل الصفحات من غير حساب. استخدامك للموقع معناه إنك موافق على الشروط دي وعلى قواعد السلوك.</p>
            <p>لازم يكون عندك 13 سنة أو أكتر عشان تعلق أو تنضم لسيرفر Discord. ولو عندك أقل من 18 سنة، مشاركتك في الفعاليات بتكون بموافقة ولي أمرك.</p>
            <p>الموقع متقدم زي ما هو. الصفحات والألعاب والمميزات ممكن تتغير، وحاجة ممكن تبقى مش متاحة وإحنا شغالين عليها.</p>
          </section>
          <section><h2>التقييمات والتعليقات</h2>
            <p>تقييم لعبة أو كتابة تعليق بيعمل حساب مجهول عشوائي في المتصفح بتاعك، زي ما هو موصوف في قسم الخصوصية تحت. بنحتفظ بتقييم واحد لكل لعبة. التعليقات واسم العرض اللي بتختاره والصورة بتاعتك ممكن يظهروا لزوار تانيين.</p>
            <p>اكتب بطريقة تبقى مبسوط لو أي حد قراها. ما تنشرش معلومات خاصة عنك أو عن أي حد تاني.</p>
          </section>
          <section><h2>تعليقاتك بتفضل بتاعتك</h2>
            <p>إنت بتفضل صاحب اللي بتكتبه. ولما تنشر، إنت بتسمحلنا نعرض التعليق ده على الموقع، ونحتفظ بيه في سجلاتنا، ونشيله لو كسر الشروط دي أو قواعد السلوك.</p>
            <p>إحنا مش بنوعد نحتفظ بأي تعليق. تعليق ممكن يتشال، وصفحة أو الموقع كله ممكن يقفل، من غير إشعار.</p>
            <p>تقدر تطلب شيل تعليق بإنك تبعت إيميل على (<a href={`mailto:${SITE.email}`}>{SITE.email}</a>). بنرد على طلب الشيل في خلال 7 أيام.</p>
          </section>
          <section><h2>سلوك المجتمع</h2>
            <p><a href="#code-of-conduct">قواعد السلوك</a> بتتطبق على التعليقات هنا، وعلى سيرفر Discord، وعلى فعاليات المجتمع. كسرها ممكن يؤدي لشيل تعليق أو سحب الوصول.</p>
          </section>
          <section><h2>الألعاب والتنزيلات ومواقع تانية</h2>
            <p>الألعاب اللي الموقع ده بيوصّل ليها عملها المجتمع وممكن تكون مستضافة في حتة تانية، زي itch.io. شروطهم وممارسات الخصوصية بتاعتهم بتتطبق أول ما تسيب الموقع ده. إحنا مش بنتحكم في الخدمات دي ومش نقدر نوعد إن تنزيل يبقى خالي من المشاكل.</p>
            <p>كل لعبة ليها الترخيص بتاعها، وصفحتها بتوصل ليه. الشروط دي مش بتضيف شروط تنزيل من عندها.</p>
          </section>
          <section><h2>الأسامي واللوجوهات</h2>
            <p>Orpita وOrpita Community ولوجوهات الموقع بتاعة المجتمع. ما تستخدمهاش بطريقة توحي بشراكة رسمية إنت مش عندك.</p>
          </section>
          <section><h2>القانون اللي بيحكم</h2>
            <p>الشروط دي بيحكمها قانون مصر. وأي نزاع عليها بيتحل في محاكم إسكندرية.</p>
          </section>
          <section><h2>التغييرات والأسئلة</h2>
            <p>الشروط دي ممكن تتغير والموقع بيكبر. النسخة الحالية دايمًا على الصفحة دي. ولو حاجة هنا مش واضحة، ابعت إيميل على (<a href={`mailto:${SITE.email}`}>{SITE.email}</a>).</p>
          </section>
      </div>
      <div className="wrap privacy-content" id="privacy"><h2>الخصوصية</h2>
        <section><h2>التقييمات والمتصفح بتاعك</h2>
          <p>تقدر تتصفح من غير ما يتعمل حساب. أول مرة تقيم أو تعلق أو تصوت على تعليق، بنعمل حساب مجهول عشوائي ونحتفظ بيه في المتصفح بتاعك. مش محتاج تدينا إيميل أو باسورد.</p>
          <p>بنستخدم الحساب ده عشان نحد التقييمات بتقييم واحد لكل لعبة ونربط تعليقاتك وتصويتك على التعليقات بنفس الحساب. مسح بيانات المتصفح، أو التصفح الخاص، أو تغيير المتصفح ممكن يديلك حساب جديد.</p>
        </section>
        <section><h2>التعليقات باينة لزوار تانيين</h2>
          <p>بنخزن الاسم والتعليق والصورة الجاهزة اللي بتختارها، مع وقت النشر. تعليقك واسمك والصورة بتاعتك ممكن يظهروا على الموقع. وتعليق اللعبة ممكن يبين تقييمك كمان.</p>
          <p>ما تحطش معلومات خاصة في تعليق. تقدر تختار اسم عرض بدل اسمك الحقيقي.</p>
        </section>
        <section><h2>بنفتكر اسمك</h2>
          <p>بعد ما تنشر تعليق، بنفتكر الاسم اللي دخلته على الجهاز ده عشان تعليقك اللي جاي يبدأ بنفس الاسم. تقدر تعدله قبل النشر. النسخة المحفوظة دي بتفضل في المتصفح بتاعك ومش بتتزامن مع أجهزة تانية.</p>
        </section>
        <section><h2>خدمات Google والحماية من البوتات</h2>
          <p>بنستخدم Google Firebase عشان نستضيف الموقع ونخزن التقييمات والتعليقات والحسابات المجهولة.</p>
          {appCheckEnabled
            ? <p>بنستخدم Google reCAPTCHA عشان نساعد نحمي التقييمات والتعليقات من البوتات. Google ممكن تعالج معلومات عن المتصفح والاتصال بتاعك، بما فيها عنوان IP بتاعك، عشان الحماية دي.</p>
            : <p>حماية Google reCAPTCHA من البوتات بتتجهز بس لسه مش شغالة في النسخة التجريبية دي.</p>}
          <p>اقرا <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">سياسة الخصوصية</a> و<a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">شروط الخدمة</a> بتاعة Google عشان تعرف خدماتها بتتعامل مع المعلومات إزاي.</p>
        </section>
        <section><h2>إيه اللي مش بنجمعه</h2>
          <p>كود الموقع بتاعنا مش بيخزن عنوان IP بتاعك ومش بيعمل بصمة جهاز. الموقع بيستخدم تحليلات بسيطة من عندنا: رقم زائر عشوائي بيتحفظ في متصفحك، وبيتسجل الصفحات اللي اتفتحت والأزرار اللي اتداس عليها ومدة الزيارة، من غير أي بيانات شخصية. الرقم ده مش مربوط باسمك ولا بإيميلك، والبيانات بيقراها صاحب الموقع بس. الكلام ده مش معناه إن الخدمات اللي بتشغل الموقع أو بتحميه مش بتعالج أي معلومات اتصال. صفحة الرئيسية بتطلب بيانات عامة من Discord (عدد الأعضاء اللي أونلاين) عشان تعرضها، وفيديوهات YouTube بتتضمّن بنطاق youtube-nocookie، فالمتصفح بتاعك بيكلم الخدمتين دول مباشرة لما الصفحات دي تتحمّل.</p>
        </section>
        <section><h2>اختياراتك</h2>
          {process.env.NEXT_PUBLIC_COMMENT_LIFECYCLE === "true" && <p>طول ما المتصفح ده لسه عارف حسابك، تقدر تعدل أو تمسح تعليقك. التعليق الممسوح مش بيبان على الموقع تاني ومش تقدر ترجعه. ممكن نفضل محتفظين بالتعليقات الممسوحة والنسخ اللي قبلها في سجلاتنا. وهي مش متاحة لزوار تانيين عن طريق الموقع. بعد المسح، تقدر تكتب تعليق جديد على الصفحة دي. تعليق واحد بس من حسابك بيبان على صفحة في نفس الوقت.</p>}
          <p>تقدر تتصفح من غير ما تقيم أو تعلق. تقدر تشيل الحساب المجهول المحفوظ والاسم المفتكر بمسح بيانات الموقع ده في المتصفح بتاعك. ده مش بيشيل التقييمات أو التعليقات اللي متخزنة عندنا خلاص.</p>
          <p>عشان تسأل عن بياناتك أو تطلب شيل تعليق، ابعت إيميل على (<a href={`mailto:${SITE.email}`}>{SITE.email}</a>). حط لينك الصفحة وتفاصيل كفاية عشان نلاقي التعليق. ممكن نحتاج معلومات أكتر عشان نتحقق من الطلب.</p>
        </section>
      </div>
      <div className="wrap privacy-content" id="code-of-conduct"><h2>قواعد السلوك</h2>
          <section><h2>ده بيتطبق فين</h2>
            <p>القواعد دي بتغطي التعليقات على الموقع ده، وسيرفر Discord بتاع Orpita، وجامز ألعاب المجتمع، وأي فعالية بنعملها. بتتطبق على كل اللي بيشاركوا، بما فيهم المنظمين والمتطوعين.</p>
            <p><a href={SITE.discord.invite}>سيرفر Discord</a> ليه قواعده الخاصة، والقواعد دي بتتطبق فوقها.</p>
            <p>التسجيل في جام معناه إنك موافق على القواعد دي.</p>
            <p>لو عندك أقل من 18 سنة، مشاركتك في الفعاليات بتكون بموافقة ولي أمرك. كل فعالية فيها ملحوظة سلامة قصيرة بتوضح ده معناه إيه للفعالية دي.</p>
          </section>
          <section><h2>عايزين الناس تتصرف إزاي</h2>
            <ul>
              <li>كن مباشر عن الشغل ولطيف مع الشخص. انتقد لعبة أو تصميم أو فكرة، مش الشخص اللي عملها.</li>
              <li>افترض إن حد ممكن يكون جديد. الأسئلة اللي باينة بديهية ليك هي سبب إن المجتمع مفيد.</li>
              <li>ادي الكريديت للفن والموسيقى والكود والأفكار اللي مش بتاعتك.</li>
              <li>اسأل قبل ما تشارك شغل حد تاني أو سكرين شوتس أو رسايل خاصة.</li>
              <li>خلي الفيدباك محدد كفاية عشان يتنفذ. «الجزء ده ملخبط» بيساعد أكتر من «ده وحش».</li>
            </ul>
          </section>
          <section><h2>إيه اللي مش مسموح</h2>
            <ul>
              <li>مضايقة أو تهديدات أو خطاب كراهية أو شتايم موجهة لأي حد عشان هو مين.</li>
              <li>محتوى أو اهتمام جنسي في مساحات المجتمع، وأي محتوى جنسي بيخص قاصرين.</li>
              <li>مشاركة معلومات خاصة بتاعة حد من غير إذنه.</li>
              <li>سبام أو إعلانات مش مطلوبة أو نصب، أو لينكات لألعاب وأصول مقرصنة.</li>
              <li>تعطيل جام أو ستريم أو نقاش بالعمد بعد ما اتطلب منك توقف.</li>
              <li>تقديم شغل حد تاني على إنه شغلك، أو تقديمه لجام كمشاركة.</li>
            </ul>
          </section>
          <section><h2>الإبلاغ عن مشكلة</h2>
            <p>لو حاجة حصلت، ابعت إيميل على <a href={`mailto:${SITE.email}`}>{SITE.email}</a> باللي حصل وفين حصل وأي لينكات أو سكرين شوتس. البلاغات بتروح للمنظمين على العنوان ده، وهما بس اللي بيقروها. ولو المشكلة على Discord، تقدر كمان تبعت لمشرف هناك.</p>
            <p>ما تنشرش بلاغ علنًا، وما تواجهش الشخص بنفسك لو حاسس إن ده مش آمن.</p>
          </section>
          <section><h2>إيه اللي بيحصل بعد بلاغ</h2>
            <p>بنأكد استلام البلاغ في خلال 7 أيام. بنبص على اللي اتبلغ عنه وبنتكلم مع الناس اللي ليهم علاقة لو ده يساعد. على حسب اللي بنلاقيه، ممكن نشيل تعليق، أو ندي تحذير، أو نكتم أو نشيل حد من السيرفر، أو نرفض مشاركة في جام. بنحتفظ بسجل للبلاغات عشان أي نمط يبقى باين.</p>
            <p>مش هنشارك مين بلغ عن حاجة مع الشخص المبلغ عنه، إلا لو إخفاء ده هيخلي الوضع مش آمن لحد.</p>
            <p>لو مش موافق على قرار، رد على نفس الإيميل في خلال 14 يوم. منظم تاني بيراجعه وبيرد عليك.</p>
          </section>
      </div>
        </>
      ) : (
        <>
      <div className="wrap privacy-content" id="terms"><h2>Terms of Use</h2>
          <section><h2>Using the site</h2>
            <p>This site is run by Orpita Community, a volunteer game-making community. It is not a registered organisation: the organisers run it as individuals, and nothing here creates a company or a partnership.</p>
            <p>You can read every page without an account. Using the site means you accept these terms and the Code of Conduct.</p>
            <p>You need to be 13 or older to comment or to join the Discord server. If you are under 18, you take part in events with a guardian&apos;s consent.</p>
            <p>The site is offered as it is. Pages, games and features can change, and something can be unavailable while we work on it.</p>
          </section>
          <section><h2>Ratings and comments</h2>
            <p>Rating a game or writing a comment creates a random anonymous account in your browser, as described in the Privacy page. One rating per game is kept. Comments, the display name you choose and your avatar can be shown to other visitors.</p>
            <p>Please write in a way you would be happy for anyone to read. Do not post private information about yourself or anyone else.</p>
          </section>
          <section><h2>Your comments stay yours</h2>
            <p>You keep ownership of what you write. By posting, you allow us to show that comment on the site, keep it in our records, and remove it if it breaks these terms or the Code of Conduct.</p>
            <p>We do not promise to keep any comment. A comment can be removed, and a page or the whole site can close, without notice.</p>
            <p>You can ask for a comment to be removed by emailing <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We answer a removal request within 7 days.</p>
          </section>
          <section><h2>Community behaviour</h2>
            <p>The <a href="#code-of-conduct">Code of Conduct</a> applies to comments here, to the Discord server and to community events. Breaking it can lead to a comment being removed or access being withdrawn.</p>
          </section>
          <section><h2>Games, downloads and other sites</h2>
            <p>Games linked from this site are made by the community and may be hosted somewhere else, such as itch.io. Their own terms and privacy practices apply once you leave this site. We do not control those services and cannot promise a download is free of problems.</p>
            <p>Every game keeps its own licence, and its page links to it. These terms do not add download terms of their own.</p>
          </section>
          <section><h2>Names and logos</h2>
            <p>Orpita, Orpita Community and the site&apos;s logos belong to the community. Do not use them in a way that suggests an official partnership you do not have.</p>
          </section>
          <section><h2>Governing law</h2>
            <p>These terms are governed by the law of Egypt. A dispute about them is settled in the courts of Alexandria.</p>
          </section>
          <section><h2>Changes and questions</h2>
            <p>These terms can change as the site grows. The current version is always on this page. If something here is unclear, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
          </section>
      </div>
      <div className="wrap privacy-content" id="privacy"><h2>Privacy</h2>
        <section><h2>Ratings and your browser</h2>
          <p>You can browse without an account being created. When you first rate, comment or vote on a comment, we create a random anonymous account and keep it in your browser. You do not need to give us an email address or password.</p>
          <p>We use that account to limit ratings to one per game and connect your comments and comment votes to the same account. Clearing your browser data, using private browsing or changing browsers can give you a new account.</p>
        </section>
        <section><h2>Comments are visible to other visitors</h2>
          <p>We store the name, comment and built-in avatar you choose, along with the time you post. Your comment, name and avatar can be shown on the site. A game comment can also show your rating.</p>
          <p>Please do not include private information in a comment. You can choose a display name rather than your real name.</p>
        </section>
        <section><h2>Remembering your name</h2>
          <p>After you post a comment, we remember the name you entered on that device so your next comment can start with the same name. You can edit it before posting. That saved copy stays in your browser and is not synced to other devices.</p>
        </section>
        <section><h2>Google services and bot protection</h2>
          <p>We use Google Firebase to host the site and store ratings, comments and anonymous accounts.</p>
          {appCheckEnabled
            ? <p>We use Google reCAPTCHA to help protect ratings and comments from bots. Google may process information about your browser and connection, including your IP address, for this protection.</p>
            : <p>Google reCAPTCHA bot protection is being prepared but is not active in this preview.</p>}
          <p>Read Google&apos;s <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> for how its services handle information.</p>
        </section>
        <section><h2>What we do not collect</h2>
          <p>Our site code does not store your IP address or create a device fingerprint. The site uses simple first-party analytics: a random visitor id stored in your browser, recording pages opened, buttons clicked and visit duration, with no personal data. The id is not linked to your name or email, and only the site owner can read the data. These statements do not mean that the services used to run or protect the site process no connection information. The home page requests public data from Discord (how many members are online) to display it, and YouTube videos are embedded through youtube-nocookie, so your browser contacts both services directly when those pages load.</p>
        </section>
        <section><h2>Your choices</h2>
          {process.env.NEXT_PUBLIC_COMMENT_LIFECYCLE === "true" && <p>While this browser still recognizes your account, you can edit or delete your own comment. A deleted comment is no longer shown on the site and you cannot bring it back. We may still keep deleted comments and earlier versions in our records. They are not available to other visitors through the site. After deleting, you can write a new comment on that page. Only one comment from your account is visible on a page at a time.</p>}
          <p>You can browse without rating or commenting. You can remove the saved anonymous account and remembered name by clearing this site&apos;s data in your browser. This does not remove ratings or comments already stored with us.</p>
          <p>To ask about your data or request removal of a comment, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Include a link to the page and enough detail to find the comment. We may need more information to check the request.</p>
        </section>
      </div>
      <div className="wrap privacy-content" id="code-of-conduct"><h2>Code of Conduct</h2>
          <section><h2>Where this applies</h2>
            <p>This code covers comments on this site, the Orpita Discord server, community game jams and any event we run. It applies to everyone taking part, including organisers and volunteers.</p>
            <p>The <a href={SITE.discord.invite}>Discord server</a> keeps its own rules, and this code applies on top of them.</p>
            <p>Signing up to a jam means you accept this code.</p>
            <p>If you are under 18, you take part in events with a guardian&apos;s consent. Each event carries a short safety note with what that means for that event.</p>
          </section>
          <section><h2>How we want people to behave</h2>
            <ul>
              <li>Be direct about the work and kind about the person. Critique a game, a design or an idea, not the person who made it.</li>
              <li>Assume someone may be new. Questions that feel obvious to you are the reason a community is useful.</li>
              <li>Give credit for art, music, code and ideas that are not yours.</li>
              <li>Ask before sharing someone else&apos;s work, screenshots or private messages.</li>
              <li>Keep feedback specific enough to act on. &quot;This part is confusing&quot; helps more than &quot;this is bad&quot;.</li>
            </ul>
          </section>
          <section><h2>What is not allowed</h2>
            <ul>
              <li>Harassment, threats, hate speech or slurs aimed at anyone for who they are.</li>
              <li>Sexual content or attention in community spaces, and any sexual content involving minors.</li>
              <li>Sharing someone&apos;s private information without their permission.</li>
              <li>Spam, unsolicited advertising, scams, or links to pirated games and assets.</li>
              <li>Deliberately disrupting a jam, a stream or a discussion after being asked to stop.</li>
              <li>Passing off someone else&apos;s work as your own, or submitting it to a jam as an entry.</li>
            </ul>
          </section>
          <section><h2>Reporting a problem</h2>
            <p>If something happens, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with what happened, where it happened and any links or screenshots. Reports go to the organisers at that address, and they are the only people who read them. If the problem is on Discord, you can also message a moderator there.</p>
            <p>Please do not post a report publicly, and do not confront the person yourself if it feels unsafe.</p>
          </section>
          <section><h2>What happens after a report</h2>
            <p>We acknowledge a report within 7 days. We look at what was reported and talk to the people involved where that helps. Depending on what we find, we may remove a comment, give a warning, mute or remove someone from the server, or decline a jam entry. We keep a record of reports so a pattern is visible.</p>
            <p>We will not share who reported something with the person reported, unless keeping it private would make the situation unsafe for someone.</p>
            <p>If you disagree with a decision, reply to the same email within 14 days. A second organiser reviews it and answers you.</p>
          </section>
      </div>
        </>
      )}
    </PageShell>
  );
}
