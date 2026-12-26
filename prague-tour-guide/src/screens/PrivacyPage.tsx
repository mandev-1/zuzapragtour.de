'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { ProviderDetails } from '../components/ProviderDetails';
import { CookieSettings } from '../components/PrivacyControls';
import { PageBanner, Reveal } from '../components/site/SiteUI';

const LAST_UPDATED = '2026-12-26';

/* ── Shared prose typography (premium editorial, narrow measure) ── */
const SECTION = 'mt-[clamp(2rem,4vh,3rem)] border-t border-rule pt-[clamp(2rem,4vh,3rem)]';
const H2 = 'font-display text-[clamp(1.5rem,2.6vw,2rem)] font-normal leading-[1.15] text-ink';
const BODY = 'mt-[0.85rem] space-y-[1.1rem]';
const P = 'font-body text-[1.05rem] leading-[1.75] text-ink-soft';
const UL = 'list-disc space-y-3 pl-[1.3rem] font-body text-[1.05rem] leading-[1.7] text-ink-soft marker:text-brass';
const LINK =
  'rounded-sm text-burgundy underline decoration-burgundy/40 underline-offset-2 outline-none transition-colors hover:decoration-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

const PrivacyPage: React.FC = () => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <div className="premium-inner">
      <PageBanner
        kicker={isDe ? 'Rechtliches' : 'Legal'}
        title={isDe ? 'Datenschutzerklärung' : 'Privacy Policy'}
      />

      <div className="mx-auto w-full max-w-[720px] px-[clamp(1.5rem,5vw,5rem)] pb-[clamp(4rem,9vh,7rem)] pt-[clamp(2.5rem,5vh,3.5rem)]">
        {/* ── Last updated + lead ─────────────────────────────────── */}
        <Reveal>
          <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-ink-mute">
            {isDe ? 'Stand:' : 'Last updated:'} {LAST_UPDATED}
          </p>
          <p className="mt-[1.4rem] font-body text-[clamp(1.12rem,1.5vw,1.25rem)] leading-[1.7] text-ink-soft">
            {isDe
              ? 'Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Diese Erklärung informiert Sie darüber, welche Daten wir bei der Nutzung unserer Website und bei der Kommunikation mit uns verarbeiten, zu welchen Zwecken und auf welcher Rechtsgrundlage. Maßgeblich ist das anwendbare Datenschutzrecht, insbesondere die DSGVO, soweit Sie in der EU bzw. dem EWR ansässig sind.'
              : 'We take the protection of your personal data seriously. This notice explains what data we process when you use our website or communicate with us, for what purposes, and on what legal basis. Applicable data protection law applies, including the GDPR if you are in the EU or EEA.'}
          </p>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Verantwortliche' : 'Controller'}</h2>
          <ProviderDetails de={isDe} />
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Anfragen und Buchungen' : 'Enquiries and bookings'}</h2>
          <div className={BODY}>
            <p className={P}>{isDe
              ? 'Wenn Sie uns kontaktieren, verwenden wir Ihre Angaben zur Beantwortung Ihrer Anfrage und zur Planung und Durchführung der Führung (Art. 6 Abs. 1 Buchst. b DSGVO). Das Formular benötigt Ihren Namen und Ihre E-Mail-Adresse. Telefon, Tour, Termin und Nachricht sind freiwillig. Netlify Forms nimmt die Angaben für uns entgegen. Sie können uns auch direkt anrufen oder eine E-Mail schreiben.'
              : 'We use your details to respond to your enquiry and arrange and provide your tour (GDPR Art. 6(1)(b)). The form requires a name and email address. Phone, tour, date and message are optional. Netlify Forms receives the details on our behalf. You can also call or email us directly.'}</p>
            <p className={P}>{isDe
              ? 'Bei allgemeinen Fragen beruht die Antwort auf unserem berechtigten Interesse an der Kommunikation mit Interessierten (Art. 6 Abs. 1 Buchst. f DSGVO). Bei E-Mails verarbeitet unser Postfachanbieter Seznam.cz die Nachricht. Wenn Sie WhatsApp wählen, verarbeitet WhatsApp Ireland Ihre Kontaktdaten und Verbindungsdaten nach eigenen Regeln. WhatsApp ist freiwillig.'
              : 'For general questions, we rely on our legitimate interest in responding to people interested in our services (GDPR Art. 6(1)(f)). Our email provider Seznam.cz processes email messages. If you choose WhatsApp, WhatsApp Ireland processes contact and connection data under its own terms. Using WhatsApp is optional.'}{' '}
              <a className={LINK} href="https://www.whatsapp.com/legal/privacy-policy-eea" rel="noreferrer">WhatsApp · {isDe ? 'Datenschutz' : 'Privacy'}</a>
            </p>
          </div>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Hosting und technische Daten' : 'Hosting and technical data'}</h2>
          <div className={BODY}>
            <p className={P}>{isDe
              ? 'Netlify, Inc. (USA) betreibt diese Website und verarbeitet für uns Formulare und Statistiken. Beim Aufruf erhält Netlify unter anderem IP-Adresse, Browserdaten, angeforderte URL und Zeitpunkt. Für die Auslieferung, Fehleranalyse und Abwehr von Missbrauch verarbeiten wir diese Daten aufgrund unseres berechtigten Interesses an einem sicheren Betrieb (Art. 6 Abs. 1 Buchst. f DSGVO). Technische Protokolle sind von den optionalen Besuchsstatistiken getrennt.'
              : 'Netlify, Inc. (USA) hosts this site and processes forms and statistics on our behalf. Requests transmit the IP address, browser details, requested URL and time to Netlify. Our legitimate interest in delivering and securing the website, troubleshooting and preventing abuse is the basis for this processing (GDPR Art. 6(1)(f)). Technical logs are separate from optional visitor statistics.'}</p>
            <p className={P}>{isDe
              ? 'Daten können in den USA verarbeitet werden. Netlifys Auftragsverarbeitungsbedingungen sehen für erfasste Übermittlungen den EU-US-Datenschutzrahmen und andernfalls die Standardvertragsklauseln der EU-Kommission vor. Informationen und eine Kopie der Garantien erhalten Sie bei uns oder über diesen Link.'
              : 'Data may be processed in the US. Netlify’s data processing terms provide for the EU-US Data Privacy Framework for covered transfers and otherwise the European Commission’s standard contractual clauses. For details and a copy of the safeguards, contact us or follow this link.'}{' '}
              <a className={LINK} href="https://www.netlify.com/pdf/netlify-dpa.pdf" rel="noreferrer">Netlify DPA (PDF)</a>
            </p>
          </div>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Cookies und Ihre Wahl' : 'Cookies and your choice'}</h2>
          <div className={BODY}>
            <p className={P}>{isDe
              ? 'Statistik ist freiwillig und zunächst ausgeschaltet. Erst nach Ihrer Zustimmung werten wir Besuche aus und testen die Tourenauswahl (Art. 6 Abs. 1 Buchst. a DSGVO). Sie können ebenso einfach ablehnen und die Website einschließlich der Buchungsanfrage weiter nutzen. Ein Widerruf wirkt für die Zukunft. Die bisherige Verarbeitung bleibt rechtmäßig.'
              : 'Statistics are optional and off by default. Only with your consent do we measure visits and compare tour layouts (GDPR Art. 6(1)(a)). You can decline and still use the site and enquiry form. Withdrawal takes effect for the future without affecting the lawfulness of processing before withdrawal.'}</p>
            <CookieSettings className="rounded-md bg-burgundy px-5 py-3 font-hanken font-semibold text-white" />
            <p className={P}>{isDe
              ? 'Das notwendige Cookie zpt_consent speichert Ihre Entscheidung für 180 Tage. Schließen ohne Auswahl beim ersten Besuch gilt als Ablehnung. Frühere Widersprüche (zpt_notrack) bleiben bis zu einer Änderung wirksam. Wenn Sie eine Sprache auswählen, merkt sich der Browser diese lokal (zpt.lang), bis Sie sie ändern oder löschen. Eine ausdrücklich gewählte Saisonvorschau (zpt.season) gilt nur im aktuellen Tab. Diese Einstellungen dienen der Umsetzung Ihrer Wünsche (Art. 6 Abs. 1 Buchst. f DSGVO).'
              : 'The necessary zpt_consent cookie remembers your choice for 180 days. Closing the initial notice counts as declining. Previous opt-outs (zpt_notrack) remain effective until changed. A language you select is stored locally (zpt.lang) until changed or cleared. A requested seasonal preview (zpt.season) is limited to the current tab. Our legitimate interest is to honour your settings (GDPR Art. 6(1)(f)).'}</p>
          </div>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Was die Statistik erfasst' : 'What statistics record'}</h2>
          <div className={BODY}>
            <p className={P}>{isDe
              ? 'Mit Ihrer Einwilligung vergeben wir pro Tab eine zufällige Kennung mit Ereigniszähler (zpt_visit im Sitzungsspeicher). Sie gilt für die Sitzung dieses Tabs. So können wir einzelne Besuchsabläufe und zusammengefasste Ergebnisse ansehen, um Navigation und Angebote zu verbessern. Wir verwenden dafür keine besuchsübergreifende Personenkennung.'
              : 'With consent we assign a random ID and event counter to each tab (zpt_visit in session storage) for that tab’s session. We review individual visit timelines and aggregated results to improve navigation and our tours. We do not assign a personal ID across visits.'}</p>
            <ul className={UL}>
              <li>{isDe ? 'Seitenpfad, Uhrzeit, Herkunftsdomain, Bildschirmbreite als Kategorie (unter oder ab 900 Pixel), sichtbare Zeit und Lesefortschritt bei Artikeln in Vierteln.' : 'Page path, time, referring domain, screen category (below or from 900 pixels), time visible and article reading progress in quarters.'}</li>
              <li>{isDe ? 'Klicks auf Links und Schaltflächen mit Bezeichnung und Position im Seitenbereich, etwa WhatsApp oder Telefon. Beim Kopieren erkennen wir nur die Kategorie E-Mail oder Telefonnummer und den Seitenbereich. Den kopierten Text übertragen wir nicht.' : 'Clicks on links and buttons, including their labels and section, such as WhatsApp or phone. For copies we send only the email or phone category and section, never the copied text.'}</li>
              <li>{isDe ? 'Erfolgreiches Absenden, Formularart und gewählte Tour. Name, Kontaktdaten, Termin und Nachricht aus dem Formular werden nicht in die Statistik übernommen. Die Statistik speichert keine IP-Adressen oder Browserkennungen.' : 'Successful submission, form type and selected tour. Form names, contact details, dates and messages from guests are excluded. We do not store IP addresses or browser identifiers in the statistics.'}</li>
            </ul>
            <p className={P}>{isDe
              ? 'Auf großen Bildschirmen vergleichen wir zwei Tourenansichten. Das Cookie zpt_ab_tours merkt sich A oder B für 60 Tage. zpt_ab_tours_seen merkt sich lokal, welche Variante bereits gezählt wurde. Bei einer Testvorschau kann zpt_ab_tours_qa die Zählung für 60 Tage ausschließen. Wir zählen Aufrufe, Klicks und Anfragen je Variante und vermerken die Variante im Besuchsablauf. Ein Widerruf entfernt diese Einstellungen und die Tab-Kennung.'
              : 'On large screens we compare two tour layouts. The zpt_ab_tours cookie keeps A or B for 60 days. Local storage zpt_ab_tours_seen remembers which version has been counted. A test preview can exclude a browser for 60 days with zpt_ab_tours_qa. We count views, clicks and enquiries by layout and include the layout in the visit timeline. Withdrawal clears these settings and the tab ID.'}</p>
          </div>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Karten, Videos und externe Links' : 'Maps, videos and outside links'}</h2>
          <p className={P}>{isDe
            ? 'Karten und Videos werden erst auf Ihren ausdrücklichen Wunsch für die jeweilige Ansicht geladen. Je nach Inhalt erhalten OpenStreetMap oder CARTO und das Netzwerk unpkg für die Kartensoftware bzw. YouTube (Google) Ihre IP-Adresse und Browserdaten. Diese Anbieter können Cookies setzen und Daten außerhalb des EWR, insbesondere in den USA, verarbeiten. Ihre Einwilligung (Art. 6 Abs. 1 Buchst. a DSGVO) gilt nur für diesen Aufruf. Durch Neuladen schließen Sie den Inhalt. Externe Links, etwa zu TripAdvisor oder Instagram, führen erst beim Anklicken zum Anbieter.'
            : 'We load each map or video only when you request it. Depending on the content, OpenStreetMap or CARTO and the unpkg network for map software, or YouTube (Google), receive your IP address and browser details. They may use cookies and process data outside the EEA, including the US. Your consent (GDPR Art. 6(1)(a)) applies only to this view. Reload to close the content. External links, such as TripAdvisor and Instagram, take you to the provider only when clicked.'}</p>
        </Reveal>

        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Speicherdauer' : 'Retention'}</h2>
          <p className={P}>{isDe
            ? 'Der lokale Testvermerk bleibt bis zum Widerruf, zum Löschen im Browser oder bis zum nächsten Aufruf ohne gültige Einwilligung gespeichert. Technische Protokolle werden für Betrieb, Fehleranalyse und Sicherheitsvorfälle nach den Fristen des Hostings vorgehalten.'
            : 'The local test marker remains until withdrawal, browser deletion or the next visit without valid consent. Hosting logs are retained under the hosting service’s policies for operation, troubleshooting and security incidents.'}</p>
          <p className={P}>{isDe
            ? 'Anfragen ohne Buchung löschen wir nach Abschluss der Kommunikation, sobald wir sie nicht mehr zur Klärung offener Fragen oder Ansprüche benötigen. Bei Buchungen bewahren wir Unterlagen für die Vertragsabwicklung und die geltenden gesetzlichen Aufbewahrungsfristen auf (Art. 6 Abs. 1 Buchst. c DSGVO). Bei Streitigkeiten können wir erforderliche Unterlagen bis zur Klärung oder Verjährung zum Schutz unserer Rechte aufbewahren (Art. 6 Abs. 1 Buchst. f DSGVO).'
            : 'We delete enquiries without a booking once correspondence ends and we no longer need them for unresolved questions or claims. We retain booking documents to perform the contract and for statutory retention periods (GDPR Art. 6(1)(c)). In a dispute we may retain necessary documents until resolution or the limitation period expires to protect our rights (GDPR Art. 6(1)(f)).'}</p>
        </Reveal>

        {/* ── Your rights ─────────────────────────────────────────── */}
        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Ihre Rechte' : 'Your rights'}</h2>
          <div className={BODY}>
            <p className={P}>
              {isDe
                ? 'Soweit die DSGVO anwendbar ist, stehen Ihnen insbesondere zu: Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) sowie Widerspruch gegen die Verarbeitung (Art. 21). Liegt die Verarbeitung auf Grundlage einer Einwilligung, können Sie diese jederzeit mit Wirkung für die Zukunft widerrufen.'
                : 'Where the GDPR applies, you have the rights of access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18), data portability (Art. 20), and objection (Art. 21). Where processing is based on consent, you may withdraw it at any time with future effect.'}
            </p>
            <p className={P}>
              {isDe
                ? 'Sie haben zudem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Für Tschechien ist dies insbesondere das Úřad pro ochranu osobních údajů (ÚOOÚ). Wenn Sie in einem anderen EU-/EWR-Staat wohnen, können Sie sich auch dort an die zuständige Behörde wenden.'
                : 'You also have the right to lodge a complaint with a supervisory authority. In the Czech Republic this is notably the Office for Personal Data Protection (ÚOOÚ). If you live in another EU/EEA country, you may contact the authority there.'}
            </p>
          </div>
        </Reveal>

        {/* ── Obligation to provide data ──────────────────────────── */}
        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Pflicht zur Bereitstellung von Daten?' : 'Are you required to provide data?'}</h2>
          <div className={BODY}>
            <p className={P}>
              {isDe
                ? 'Die Nutzung der Website ist ohne aktive Angabe personenbezogener Daten möglich, soweit Sie uns nicht kontaktieren. Für eine Buchungsanfrage benötigen wir die von Ihnen mitgeteilten Kontaktdaten, um Sie zu erreichen.'
                : 'You can browse the website without actively providing personal data unless you contact us. To handle a booking request, we need the contact details you provide so we can respond.'}
            </p>
          </div>
        </Reveal>

        {/* ── Automated decision-making ───────────────────────────── */}
        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Automatisierte Entscheidungen' : 'Automated decision-making'}</h2>
          <div className={BODY}>
            <p className={P}>
              {isDe
                ? 'Wir führen keine ausschließlich automatisierte Entscheidungsfindung im Sinne von Art. 22 DSGVO durch.'
                : 'We do not carry out solely automated decision-making within the meaning of GDPR Art. 22.'}
            </p>
          </div>
        </Reveal>

        {/* ── Changes to this notice ──────────────────────────────── */}
        <Reveal as="section" className={SECTION}>
          <h2 className={H2}>{isDe ? 'Änderungen dieser Erklärung' : 'Changes to this notice'}</h2>
          <div className={BODY}>
            <p className={P}>
              {isDe
                ? 'Wir können diese Datenschutzerklärung anpassen, wenn sich unsere Verarbeitung oder der gesetzliche Rahmen ändert. Die jeweils aktuelle Version ist auf dieser Seite mit Datum abrufbar.'
                : 'We may update this privacy notice if our processing or legal requirements change. The current version is always available on this page with a “last updated” date.'}
            </p>
          </div>
        </Reveal>

        {/* ── Cross-link to Terms ─────────────────────────────────── */}
        <Reveal className={SECTION}>
          <Link
            href="/terms"
            className="group inline-flex items-center gap-[0.5rem] rounded-sm font-body text-[1.05rem] text-burgundy underline decoration-burgundy/40 underline-offset-2 outline-none transition-colors hover:decoration-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
          >
            {isDe ? 'Zu den Allgemeinen Geschäftsbedingungen (AGB)' : 'Terms & Conditions'}
            <span
              className="material-symbols-outlined text-[18px] transition-transform duration-300 group-hover:translate-x-[3px]"
              aria-hidden
            >
              arrow_forward
            </span>
          </Link>
        </Reveal>
      </div>
    </div>
  );
};

export default PrivacyPage;
