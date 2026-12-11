/* Privacy policy and terms of use, shown at #/privacy and #/terms.
   EDIT HERE when the company is formed:
   - operator: the legal name, for example "Pocket Irish Dance LLC".
   - lawState: the US state whose laws govern the terms, for example "Wyoming". Leave "" to leave that sentence out.
   - updated: the date these were last changed (YYYY-MM-DD).
   These were written in plain language as a starting point. They are not legal advice: have a lawyer check them before launch. */
window.PID_LEGAL = (function () {
  const L = {
    operator: "Pocket Irish Dance LLC",
    lawState: "Wyoming",
    email: "pocketirishdance@gmail.com",
    updated: "2026-12-11"
  };

  const mail = `<a href="mailto:${L.email}">${L.email}</a>`;
  const when = new Date(L.updated + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  const sec = (h, body) => `<h2 style="margin-top:22px">${h}</h2><div class="card stack small">${body}</div>`;

  L.privacy = () => `
    <p class="muted" style="margin-top:0">Last updated ${when}</p>
    <div class="card stack small">
      <p style="margin-top:0"><strong>The short version.</strong> Your dancers, results, photos and notes stay on your phone. We never see them. If you choose to use Friends, we keep your email address and the wins you choose to share, so your friends can see them. If you choose to share a dancer's results with their teacher, we keep a copy of those results so that teacher, and only that teacher, can see them. We don't sell anything about you, there are no adverts, and nothing follows you around the web. We only count visits, with no cookies and nothing that identifies you.</p>
      <p style="margin-bottom:0">This policy explains what ${L.operator} ("we", "us") does with information in the Pocket Irish Dance app and at pocketirishdance.com.</p>
    </div>

    ${sec("What stays on your phone", `
      <p style="margin-top:0">These are saved only in the app's storage on your own phone or computer. They are not sent to us or anyone else, unless you choose to share a dancer's results with their teacher (see below):</p>
      <ul>
        <li>your organization, region and level settings</li>
        <li>your dancers' names and levels</li>
        <li>competition results, rounds, judges, marks and notes</li>
        <li>photos and screenshots of results</li>
        <li>checklist ticks</li>
      </ul>
      <p><strong>Reading results photos.</strong> When you add a photo or screenshot, the app reads the text on your phone. The photo is not uploaded anywhere.</p>
      <p style="margin-bottom:0"><strong>Backups.</strong> A backup file you save is yours. It goes wherever you choose to keep it. Because we never hold this information, we can't recover it if your phone is lost or the app's storage is cleared, so please save a backup now and then. You can remove it at any time by deleting a dancer or result, or all at once with Settings › Erase everything on this phone.</p>`)}

    ${sec("Friends (only if you sign up)", `
      <p style="margin-top:0">Friends is optional. If you create an account, we keep:</p>
      <ul>
        <li>your email address, to send you sign-in codes (there are no passwords)</li>
        <li>the name you choose to show your friends</li>
        <li>the groups you start or join</li>
        <li>each win you choose to share: the first name or nickname you enter, the dance, level, placing, feis and date, exactly as shown in the preview before you share</li>
        <li>the cheers you send and receive</li>
      </ul>
      <p><strong>Who can see it.</strong> Only people in the same private group. Groups can only be joined with an invite code. Nothing you share is public.</p>
      <p style="margin-bottom:0"><strong>Your choices.</strong> You can un-share a win, leave a group, download your data or delete your account at any time in Settings › Your account and data (also in Friends › Your account). Deleting your account removes everything you put online straight away.</p>`)}

    ${sec("Sharing results with your dancer's teacher (only if you agree)", `
      <p style="margin-top:0">You can pick each dancer's school in the app. Picking a school shares nothing. Schools come from the organizations' public school lists, or are added by parents.</p>
      <p><strong>Teachers are checked.</strong> A teacher can ask to be the teacher for a school. We check each one by hand, for example against the school's own website and the teaching credentials they send us, before they can see anything. A school has one checked teacher in the app at a time, and we show you their name before you decide.</p>
      <p><strong>Off until you agree.</strong> Nothing is shared with a teacher unless you agree, for one dancer at a time, to share with that named teacher. Once you agree, all of that dancer's results are shared, including new ones you add, until you turn it off.</p>
      <p>For each shared dancer, we keep and the teacher can see:</p>
      <ul>
        <li>the dancer's name, as you type it when you agree (for example a first name and the first letter of the surname)</li>
        <li>for each result: the feis, date, dance, level, placing, number of dancers, score, recall, each judge's name and placing, and the judges' written comments</li>
      </ul>
      <p><strong>Never shared:</strong> photos, your own notes, the journal, what you wrote about judges, other dancers you haven't chosen to share, and your email address.</p>
      <p><strong>Stopping.</strong> You can stop sharing at any time on the dancer's School page. Everything shared for that dancer is deleted straight away. Deleting the dancer, changing school or deleting your account does the same. If the school's teacher changes or leaves the app, sharing stops and the new teacher sees nothing unless you agree again.</p>
      <p><strong>Teachers' own information.</strong> If you ask to be a school's teacher, we keep the name, qualification and details you give us, and your email address, to check your request. Families at that school see your name once you're approved. To help us check requests, our school list also keeps the teacher names and school contact details that the dance organizations publish on their own public school lists. Only our team sees these.</p>
      <p style="margin-bottom:0">Our team approves teachers, but doesn't look at families' shared results.</p>`)}

    ${sec("Dress marketplace (only if you use it)", `
      <p style="margin-top:0">Anyone with an account can browse. If you message a seller or buyer, we keep your messages so you both can read them, and we send a short email when you have a new one (it doesn't include the message).</p>
      <p><strong>If you sell</strong>, we keep:</p>
      <ul>
        <li>your first name, region and country, and your dancer's school, which buyers can see</li>
        <li>the names and dates of the feiseanna that show you have a dancer competing (not the placings or the results photos), to check you can sell</li>
        <li>your listings and their photos. Photos are made smaller on your phone first, which also removes any location saved in them. Only signed-in people can see them.</li>
        <li>reviews buyers leave you, shown without the buyer's name</li>
      </ul>
      <p><strong>Pocket Verified (optional).</strong> If you ask for it, you give us your dancer's name as it appears in feis results, competitor numbers and links to results, your dancer's school (its name, city and country if it isn't already in the app), your dancer's teacher's name and, if you choose, their email or phone, and a photo of your own driver's licence or passport. Our team uses these to check by hand, including by contacting the teacher to ask whether your dancer takes class with them. We tell the teacher only your dancer's name and that you asked to be verified. Your photo ID is made smaller on your phone first, which also removes any location saved in it. It's kept in private storage that only you and our team can open, and we delete it as soon as we verify or decline your request (or when you delete your account, if that's sooner). Only our team sees any of this. It's never shown to buyers or other families.</p>
      <p><strong>Never shown to other families:</strong> your email address, your surname, your dancer's name, and your results.</p>
      <p style="margin-bottom:0"><strong>Reports.</strong> If someone reports a listing or conversation, our team can read that conversation to check it. Taking a listing down, or deleting your account, removes your listings, messages and reviews.</p>`)}

    ${sec("Counting visits", `
      <p style="margin-top:0">To know whether the app is helping anyone, we count how often the website is visited and the app is opened, whether it was opened from a home screen, and which sections and games are used. We use <strong>GoatCounter</strong>, a privacy-friendly counter, for this.</p>
      <ul>
        <li>No cookies, and nothing is saved on your phone for it.</li>
        <li>No ID for you or your device, and no advertising or cross-site tracking.</li>
        <li>Only the name of what happened is sent, like "Game: Feis day bingo". Never your dancers, results, judges, notes, searches or anything you type.</li>
        <li>GoatCounter also sees the browser and device type, screen size, country (worked out from your IP address, which it does not keep) and, for the website, the name of the site that linked you here. We only ever see totals.</li>
      </ul>
      <p style="margin-bottom:0">Nothing is counted if your browser is set to "Do Not Track" or Global Privacy Control, or while you're offline.</p>`)}

    ${sec("Companies that help us run the app", `
      <p style="margin-top:0">We use a small number of service providers. They may only use information to provide their service to us.</p>
      <ul>
        <li><strong>Supabase</strong> stores Friends accounts, groups, shared wins and cheers, schools, teacher requests, results shared with teachers, and the dress marketplace (listings, photos, messages and reviews), in a data centre in the United States.</li>
        <li><strong>Resend</strong> sends the sign-in code emails, so it receives your email address. It also emails our team the details of each new teacher request, so we can check it, and sends marketplace emails (new message alerts, and reports and checks to our team).</li>
        <li><strong>GitHub Pages</strong> delivers the app's pages to your phone.</li>
        <li><strong>GoatCounter</strong> counts visits, as described above.</li>
        <li><strong>Apple</strong> handles purchases in the iPhone app. Apple takes the payment; we never see your card or Apple ID details. The app only learns which extras you bought, and remembers that on your phone.</li>
      </ul>
      <p style="margin-bottom:0">Like any website, these providers may briefly record technical details such as your IP address and device type, to keep their services secure and working. We don't use these details to track you.</p>`)}

    ${sec("What we don't do", `
      <ul style="margin:0">
        <li>We don't sell or rent your information, or "share" it for advertising.</li>
        <li>We don't show adverts.</li>
        <li>We don't use cookies, advertising trackers or tracking that follows you to other websites.</li>
        <li>We don't use your information to train AI.</li>
      </ul>`)}

    ${sec("Children", `
      <p style="margin-top:0">Pocket Irish Dance is made for parents, guardians and dance teachers, not for children. Accounts are only for adults aged 18 or over, and children should not create accounts.</p>
      <p>Parents may record their own children's competition details on their own phone, where we can't see them. If a parent shares a win through Friends, only the first name or nickname they type and the result are shared, and only with their private groups. If a parent agrees to share a dancer's results with their teacher, only that checked teacher can see them, and the parent can stop at any time.</p>
      <p style="margin-bottom:0">We don't knowingly collect personal information directly from children. If you think a child has created an account, email us and we will delete it.</p>`)}

    ${sec("Deleting your account", `
      <p style="margin-top:0">You can delete your account yourself, inside the app, at any time: go to Settings › Your account and data › Delete my account, and type DELETE to confirm. You don't need to email us.</p>
      <p>This deletes, straight away, your sign-in and email address, your display name, your place in Friends groups, the wins you shared and your cheers, scores shared with a teacher, any request to be a school's teacher, and your dress marketplace listings, photos, messages and reviews, and your Pocket Verified request and photo ID. A group you were alone in is deleted too. If you reported something, the report is kept without your name so our team can finish checking it, and school names you added stay in the school list.</p>
      <p style="margin-bottom:0">Results saved on your phone stay there unless you also tick "Also erase everything saved on this phone", or use Settings › Erase everything on this phone. Our providers may keep copies in their backups and logs for a limited time before they are deleted.</p>`)}

    ${sec("How long we keep it", `
      <p style="margin:0">We keep Friends information until you delete it or delete your account. Our providers may keep copies in their backups and logs for a limited time before they are deleted. If an account is not used for two years, we may delete it.</p>`)}

    ${sec("Your rights", `
      <p style="margin-top:0">Wherever you live, you can ask to see, correct, download or delete the information we hold about you. Most of this you can do yourself in Settings › Your account and data. For anything else, email ${mail}. We'll answer within 30 days.</p>
      <p><strong>UK, Ireland and Europe.</strong> We use your information to provide Friends when you ask us to (to perform our agreement with you), and with your consent when you share a win or share a dancer's results with their teacher. You can withdraw consent by un-sharing, stopping sharing with the teacher, or deleting your account. Your information is stored in the United States, protected by our providers' data protection agreements, including the standard contractual clauses. You can complain to your data protection authority, such as the ICO in the UK or the Data Protection Commission in Ireland.</p>
      <p><strong>United States.</strong> We don't sell or share personal information, so there is nothing to opt out of. California residents have the right to know, delete and correct, and we won't treat you differently for using them.</p>
      <p style="margin-bottom:0"><strong>Canada and Australia.</strong> You can access and correct your information, and complain to the Office of the Privacy Commissioner of Canada or the Office of the Australian Information Commissioner.</p>`)}

    ${sec("Security", `
      <p style="margin:0">Information is sent over encrypted connections. The database only lets people see their own groups, and only lets a checked teacher see the results families agreed to share with them. No system is perfectly secure, so please don't share anything you wouldn't want friends to see. If something goes wrong that affects your information, we'll tell you.</p>`)}

    ${sec("Links to other websites", `
      <p style="margin:0">The app links to organization websites, and the judge look-up button opens a web search. Those sites have their own privacy policies.</p>`)}

    ${sec("Changes and contact", `
      <p style="margin-top:0">If we change this policy, we'll update the date above, and tell Friends members in the app before any important change.</p>
      <p style="margin-bottom:0">Questions or requests: ${mail}</p>`)}

    <p class="center small" style="margin-top:22px"><a href="#/terms">Terms of use</a></p>`;

  L.terms = () => `
    <p class="muted" style="margin-top:0">Last updated ${when}</p>
    <div class="card stack small">
      <p style="margin:0">These terms are an agreement between you and ${L.operator} ("we", "us"). By using the Pocket Irish Dance app or pocketirishdance.com, you agree to them. Please also read our <a href="#/privacy">privacy policy</a>.</p>
    </div>

    ${sec("A guide, not the official rules", `
      <p style="margin-top:0">Pocket Irish Dance is an independent, free guide for parents. It is not made by, endorsed by or connected to CLRG, An Comhdháil, WIDA, IDTANA, CRN, CRDM or any other Irish dance organization, school or feis. Their names belong to them.</p>
      <p style="margin-bottom:0">We work hard to keep things accurate, but rules, levels and feis dates change and differ by region. Always check anything important with your teacher, the feis syllabus and the organization's current official rules.</p>`)}

    ${sec("Your results and backups", `
      <p style="margin-top:0">Results, photos and notes are kept on your phone, and you are responsible for them. Please save a backup file now and then: we can't recover them if they are lost.</p>
      <p style="margin-bottom:0">The app's photo reader can misread results. Check what it suggests before you save it.</p>`)}

    ${sec("Using Friends", `
      <p style="margin-top:0">To use Friends or teacher sharing you must be a parent, guardian or dance teacher aged 18 or over. Keep your email account secure, as sign-in codes are sent there.</p>
      <p>Please be kind. You agree to:</p>
      <ul>
        <li>share only your own family's results, or results you have permission to share</li>
        <li>never use a dancer's full name, or share anything about another family's child</li>
        <li>not use the app to harass, shame or criticize dancers, teachers, judges or families</li>
        <li>not try to get into groups or accounts that aren't yours, or to disrupt the app</li>
      </ul>
      <p style="margin-bottom:0">We may remove shared content, or suspend or close an account, if these terms are broken or to keep people safe. You can delete your account at any time.</p>`)}

    ${sec("Teachers", `
      <p style="margin-top:0">If you ask to be a school's teacher in the app, you must really teach at that school, and give us true details so we can check. We may decline or remove a teacher at any time, for example if a family tells us something is wrong.</p>
      <p style="margin-bottom:0">Results families share with you are for helping their dancers. Don't pass them on, publish them, or use them for anything else, and don't pressure families to share. Families can stop sharing at any time.</p>`)}

    ${sec("Dress marketplace", `
      <p style="margin-top:0"><strong>Pocket is a noticeboard, not a shop.</strong> We let families list dresses and costumes and talk to each other. We never own, hold, inspect or ship anything, and we don't take or hold payments. Any sale is a contract between the buyer and the seller only. We are not a party to it, and we aren't responsible for the dress, its description, its delivery, payment, refunds or returns.</p>
      <p><strong>Badges.</strong> "Dance family" means the seller met our checks to sell (a dancer at a school in our list, and results from at least one feis saved in the app). "Pocket Verified" is an optional, paid check: our team checked the seller's photo ID and results from at least 2 feiseanna by hand, and confirmed the dancer's school with their teacher. To ask for it, the photo ID must be your own, and the teacher must be your dancer's real teacher. We contact the teacher ourselves; we don't share your ID with them. Badges are about the person, not a promise about any dress or sale.</p>
      <p><strong>Families only, not businesses.</strong> The marketplace is for families selling their own dancers' things. To sell, you must be a parent or guardian aged 18 or over, selling as a private person, not as a business, shop or dressmaker. Have one account only, and don't pretend to be someone else.</p>
      <p>When you sell, you agree to:</p>
      <ul>
        <li>only list items that are yours to sell, with your own, current photos, including the dated photo</li>
        <li>describe the item honestly, including size, wear, damage, alterations, let-outs and let-downs, and use a real price</li>
        <li>keep to the price, shipping and returns you list, and answer buyers in reasonable time</li>
        <li>not ship until you have been paid, and follow the shipping and customs rules where you and the buyer live</li>
        <li>keep children private in photos: no dancer's face, name, school jacket or anything else that shows who a child is</li>
      </ul>
      <p><strong>What you can list.</strong> Only Irish dance dresses, costumes and accessories, such as solo dresses, school costumes, boys' outfits, capes, wigs, tiaras, bloomers, socks and shoes. Worn bloomers, socks and shoes must be clean. You can't list:</p>
      <ul>
        <li>fake or copied designer dresses, or anything that uses a designer's or school's name or design without permission</li>
        <li>stolen items, or anything recalled, unsafe or illegal where you or the buyer live</li>
        <li>services (such as dressmaking or alterations), adverts for businesses, or items you don't have yet</li>
        <li>anything that isn't for sale, or links to other websites</li>
      </ul>
      <p><strong>Taxes and customs.</strong> Sellers are responsible for any tax on their sales. Buyers and sellers are responsible for any customs duty or import charges. Payment services such as PayPal may report sales to tax authorities.</p>
      <p><strong>Problems between buyers and sellers.</strong> Buyers and sellers both agree not to use the marketplace for scams, harassment, or anything illegal, and not to ask for payment in ways that remove buyer protection. Check a dress with your teacher before you buy: schools may have their own rules. Any problem with a sale is between the buyer and the seller. We may try to help, but we don't have to. Lost or damaged parcels are for the buyer and seller to sort out between them, so we recommend tracked, insured shipping. If something goes wrong, report it in the app, and use the protection of your payment method (such as PayPal Goods &amp; Services or your card company) to get your money back.</p>
      <p><strong>Reviews.</strong> Only leave a review for a sale that really happened, and be honest. Don't offer or accept anything in return for a review, and don't review yourself. We may remove reviews that break these rules.</p>
      <p><strong>Removing listings and accounts.</strong> We may remove listings, messages or reviews, hide a listing while we check a report, and stop anyone from using the marketplace, at any time. If you think we got it wrong, email ${mail} and we'll take another look.</p>
      <p><strong>If a sale leads to a claim against us.</strong> If someone makes a claim against ${L.operator} because of something you listed, sold, bought or said in the marketplace, or because you broke these terms, you agree to cover our reasonable costs and losses from that claim, including legal fees, as far as the law allows.</p>
      <p style="margin-bottom:0"><strong>Fees.</strong> Listing is free. Pocket Verified is optional and costs $10 a year. In the iPhone app it's a yearly Apple subscription that renews automatically until you cancel it in your iPhone Settings; the badge stays while you're subscribed. On the website we email you how to pay before we start. Paying gets our check, not a guaranteed badge: if we can't verify you, we'll explain why. If we ever add other fees, we'll tell you in the app before they start, and they won't apply to listings already up.</p>`)}

    ${sec("Purchases in the iPhone app", `
      <p style="margin:0">Some extras, like the Dress boutique and the Publication Library, are one-time purchases in the iPhone app, with no subscription. Pocket Verified is the one exception: a yearly subscription that renews automatically until you cancel it in your iPhone Settings › your name › Subscriptions, at least 24 hours before it renews. Apple takes every payment under its own terms. Refunds are handled by Apple at reportaproblem.apple.com. To get your extras on a new phone, sign in with the same Apple ID and tap Restore purchases in Settings. Deleting your Pocket account doesn't cancel or refund a purchase, because purchases belong to your Apple ID.</p>`)}

    ${sec("Notes about judges", `
      <p style="margin:0">Judge history and notes are private to your phone, to help you understand your own dancer's results. Please don't publish them or use them to target any judge.</p>`)}

    ${sec("Our content", `
      <p style="margin:0">The app's text, design and logo belong to us. You're welcome to use the app for your family and share links to it, but please don't copy it to build another product. Open-source parts of the app are used under their own licences.</p>`)}

    ${sec("No guarantees", `
      <p style="margin-top:0">The app is provided free and "as is". We don't promise it will always be available, error free or right for your situation, and we may change or stop features.</p>
      <p style="margin-bottom:0">As far as the law allows, we are not responsible for indirect losses, lost data, or decisions made using the app, and our total responsibility to you is limited to $50. Nothing in these terms takes away rights you have under the consumer laws where you live, including in the UK, Ireland, the EU and Australia.</p>`)}

    ${sec("Changes and contact", `
      <p style="margin-top:0">We may update these terms. We'll change the date above, and tell Friends members in the app before any important change. If you keep using the app after that, the new terms apply.</p>
      ${L.lawState ? `<p>These terms are governed by the laws of the State of ${L.lawState}, USA, except where the law where you live says otherwise.</p>` : ""}
      <p style="margin-bottom:0">Questions: ${mail}</p>`)}

    <p class="center small" style="margin-top:22px"><a href="#/privacy">Privacy policy</a></p>`;

  return L;
})();
