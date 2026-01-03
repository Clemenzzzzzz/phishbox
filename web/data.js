// data.js
// Mindestens 20 Szenarien: Urgency, Lookalike Domains, Attachments, CEO fraud, OAuth, Quishing, Parcel scam, Bank, Gov, etc.

window.PHISHBOX_EMAILS = [
  {
    id: 1,
    subject: "⚠️ Microsoft 365: Konto wird heute deaktiviert",
    senderName: "Microsoft Security",
    senderEmail: "security@microsoft-support-alerts.com",
    preview: "Verdächtige Aktivitäten. Bitte sofort verifizieren.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>wir haben <b>verdächtige Aktivitäten</b> in Ihrem Microsoft 365 Konto festgestellt.</p>
      <p>Um eine <b>Deaktivierung heute</b> zu verhindern, bestätigen Sie bitte Ihre Daten:</p>
      <p><a href="http://microsoft-verification-login.example.com">Konto verifizieren</a></p>
      <p>Microsoft Security Team</p>
    `,
    isPhish: true,
    tactics: ["Urgency","Brand spoofing","Lookalike domain"],
    explanation: "Dringlichkeit + Lookalike Domain. Microsoft verlinkt nicht auf fremde Domains für Login.",
    indicators: [
      "Domain sieht ähnlich aus, ist aber nicht microsoft.com",
      "Externer Login-Link",
      "Druck/Deadline ('heute deaktiviert')",
      "Generische Anrede"
    ]
  },
  {
    id: 2,
    subject: "Geplante Wartung: VPN wird am Samstag kurz unterbrochen",
    senderName: "IT Service Desk",
    senderEmail: "it-servicedesk@company.com",
    preview: "03:00–03:20, keine Aktion erforderlich.",
    bodyHtml: `
      <p>Hi,</p>
      <p>am <b>Samstag</b> zwischen <b>03:00–03:20</b> Wartung am VPN-Gateway.</p>
      <p>Es sind <b>keine Aktionen</b> erforderlich.</p>
      <p>IT Service Desk</p>
    `,
    isPhish: false,
    tactics: ["Internal notice"],
    explanation: "Plausible interne Info ohne Link/Passwortabfrage.",
    indicators: ["Keine Datenabfrage","Keine externen Links","Konkrete interne Details","Kein Druck"]
  },
  {
    id: 3,
    subject: "Rechnung #A-18473 überfällig – bitte umgehend prüfen",
    senderName: "Accounting",
    senderEmail: "accounting@payable-docs.com",
    preview: "Invoice_A-18473.xlsm im Anhang.",
    bodyHtml: `
      <p>Guten Tag,</p>
      <p>Ihre Rechnung <b>#A-18473</b> ist überfällig. Bitte prüfen Sie den Anhang.</p>
      <p>Datei: <b>Invoice_A-18473.xlsm</b></p>
      <p>Accounting</p>
    `,
    isPhish: true,
    tactics: ["Malicious attachment","Financial pressure","Impersonation"],
    explanation: "XLSM kann Makros enthalten. Unerwarteter Anhang + Zahlungsdruck.",
    indicators: ["Unerwarteter Anhang",".xlsm (Makros)","Unklarer Absender","Druck ('überfällig')"]
  },
  {
    id: 4,
    subject: "Protokoll: Projekt-Weekly 02.01.",
    senderName: "Anna Berger",
    senderEmail: "anna.berger@company.com",
    preview: "Nächste Schritte im Text.",
    bodyHtml: `
      <p>Hi zusammen,</p>
      <p>kurzes Protokoll: Tickets priorisieren, Testplan finalisieren, Demo-Termin abstimmen.</p>
      <p>LG<br/>Anna</p>
    `,
    isPhish: false,
    tactics: ["Normal internal mail"],
    explanation: "Normaler interner Kontext, kein ungewöhnlicher CTA.",
    indicators: ["Interne Domain","Plausibler Kontext","Keine Datenabfrage"]
  },
  {
    id: 5,
    subject: "Brauch dringend Hilfe – vertraulich",
    senderName: "CEO",
    senderEmail: "ceo.office.company@gmail.com",
    preview: "Bitte schnell Geschenkkarten kaufen und Codes senden.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>ich brauche dringend <b>4x 100€</b> Geschenkkarten (Apple/Google Play). Ich bin im Termin.</p>
      <p>Bitte sofort kaufen und die Codes mailen. <b>Vertraulich</b>.</p>
      <p>Danke, CEO</p>
    `,
    isPhish: true,
    tactics: ["CEO fraud","Out-of-policy request","External email"],
    explanation: "CEO-Fraud: privater Absender, Druck, Prozessumgehung (Codes per Mail).",
    indicators: ["CEO nutzt Gmail","Ungewöhnliche Bitte (Gift Cards)","Druck/Geheimhaltung","Umgeht Freigabeprozesse"]
  },
  {
    id: 6,
    subject: "Aktion erforderlich: Neue Sicherheits-App benötigt Zustimmung",
    senderName: "Security Apps",
    senderEmail: "noreply@secure-app-consent.com",
    preview: "Bitte App 'SecureMail' genehmigen.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>Zur Verbesserung der Sicherheit muss die App <b>SecureMail</b> Zugriff erhalten:</p>
      <p><a href="http://oauth-consent-securemail.example.com">Zugriff genehmigen</a></p>
    `,
    isPhish: true,
    tactics: ["OAuth phishing","Consent lure","External link"],
    explanation: "OAuth-Phishing: Zugriff wird genehmigt statt Passwort zu stehlen.",
    indicators: ["Unbekannte App","Externer Consent-Link","Kein interner IT-Kontext"]
  },
  {
    id: 7,
    subject: "Passwort zurücksetzen – Anfrage erhalten",
    senderName: "Company Accounts",
    senderEmail: "no-reply@company.com",
    preview: "Wenn nicht du, ignorieren.",
    bodyHtml: `
      <p>Hi,</p>
      <p>wir haben eine Anfrage zum Zurücksetzen Ihres Passworts erhalten.</p>
      <p>Wenn Sie das waren, nutzen Sie bitte das interne Portal (SSO) oder kontaktieren Sie den Service Desk.</p>
      <p>Wenn nicht, ignorieren Sie diese Mail.</p>
    `,
    isPhish: false,
    tactics: ["Account notice"],
    explanation: "Keine externen Links, verweist auf interne Prozesse.",
    indicators: ["Kein externer Link","Option zu ignorieren","Interne Domain"]
  },
  {
    id: 8,
    subject: "(1) Datei mit Ihnen geteilt: 'Salary_Adjustments_2026.xlsx'",
    senderName: "SharePoint",
    senderEmail: "sharepoint@documents-share.com",
    preview: "Öffnen, um Zugriff zu erhalten.",
    bodyHtml: `
      <p>Eine Datei wurde mit Ihnen geteilt:</p>
      <p><b>Salary_Adjustments_2026.xlsx</b></p>
      <p><a href="http://sharepoint-open-file.example.com">Datei öffnen</a></p>
    `,
    isPhish: true,
    tactics: ["Curiosity","Brand spoofing","External link"],
    explanation: "Neugier-Bait + Fake-Sharepoint-Link.",
    indicators: ["Absenderdomain nicht Microsoft","Unplausibles Thema","Externer Link"]
  },
  {
    id: 9,
    subject: "Interner Newsletter: Neue Benefits ab Februar",
    senderName: "HR Team",
    senderEmail: "hr@company.com",
    preview: "Öffi-Zuschussmodell & Weiterbildungsguthaben.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>ab Februar starten neue Benefits: Öffi-Zuschussmodell, Weiterbildungsguthaben und mehr.</p>
      <p>Details im Intranet.</p>
      <p>LG<br/>HR</p>
    `,
    isPhish: false,
    tactics: ["Internal comms"],
    explanation: "Plausibel intern, kein externer Link.",
    indicators: ["Interne Domain","Verweis auf Intranet","Keine Datenabfrage"]
  },
  {
    id: 10,
    subject: "DHL: Zustellung nicht möglich – Adresse bestätigen",
    senderName: "DHL Austria",
    senderEmail: "support@dhl-austria-delivery.com",
    preview: "Servicegebühr zahlen, dann erneute Zustellung.",
    bodyHtml: `
      <p>Ihr Paket konnte nicht zugestellt werden.</p>
      <p>Bitte bestätigen Sie Ihre Adresse und zahlen Sie die geringe Servicegebühr:</p>
      <p><a href="http://dhl-retry-delivery.example.com">Adresse bestätigen</a></p>
    `,
    isPhish: true,
    tactics: ["Parcel scam","Fee scam","Lookalike domain"],
    explanation: "Paket-Scam mit kleiner Gebühr + externer Link.",
    indicators: ["Lookalike Domain","Zahlungsaufforderung","Generischer Text"]
  },

  // 11–20: weitere Varianten/Tricks
  {
    id: 11,
    subject: "Angebot: Laptop Docking Stations – Rückfrage",
    senderName: "TechVendor GmbH",
    senderEmail: "sales@techvendor.at",
    preview: "Rückfrage zur Menge und Lieferadresse.",
    bodyHtml: `
      <p>Guten Tag,</p>
      <p>zu Ihrer Anfrage: Welche Menge benötigen Sie und wohin soll geliefert werden?</p>
      <p>Mit freundlichen Grüßen<br/>TechVendor GmbH</p>
    `,
    isPhish: false,
    tactics: ["Normal vendor email"],
    explanation: "Plausible Geschäftsmail ohne Link/Anhang-Druck.",
    indicators: ["Keine Links/Anhänge","Konkrete Rückfrage","Normale Signatur"]
  },
  {
    id: 12,
    subject: "Mailbox-Speicher fast voll (98%) – sofort handeln",
    senderName: "Mail Admin",
    senderEmail: "mailadmin@company-support.storage.com",
    preview: "Erhöhen Sie Speicher durch erneute Anmeldung.",
    bodyHtml: `
      <p>Warnung: Ihr Postfach ist bei <b>98%</b>.</p>
      <p>Um E-Mail-Verlust zu vermeiden, melden Sie sich an:</p>
      <p><a href="http://company-storage-login.example.com">Speicher erhöhen</a></p>
    `,
    isPhish: true,
    tactics: ["Urgency","Credential harvesting","Lookalike domain"],
    explanation: "Fake-Login, um Credentials abzugreifen.",
    indicators: ["Externer Login-Link","Dringlichkeit","Merkwürdige Domain-Kombi"]
  },
  {
    id: 13,
    subject: "Reminder: Security Awareness Training bis 15.01.",
    senderName: "Security Awareness",
    senderEmail: "awareness@company.com",
    preview: "Bitte absolvieren Sie das jährliche Training.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>Bitte absolvieren Sie das Awareness Training bis <b>15.01.</b> im Lernportal.</p>
      <p>Danke!<br/>Security Team</p>
    `,
    isPhish: false,
    tactics: ["Internal training"],
    explanation: "Interne Ankündigung, keine dubiosen Links.",
    indicators: ["Interne Domain","Plausibler Prozess","Kein Passwort/keine Zahlung"]
  },
  {
    id: 14,
    subject: "ErsteBank: Online-Banking gesperrt",
    senderName: "ErsteBank Support",
    senderEmail: "service@erste-support-security.com",
    preview: "Reaktivierung erforderlich.",
    bodyHtml: `
      <p>Aus Sicherheitsgründen wurde Ihr Zugang gesperrt.</p>
      <p><a href="http://erste-reactivate.example.com">Reaktivieren</a></p>
    `,
    isPhish: true,
    tactics: ["Brand spoofing","High stakes pressure","Credential harvesting"],
    explanation: "Bank-Spoof + Druck + externer Reaktivierungslink.",
    indicators: ["Nicht-offizielle Domain","Angst/Dringlichkeit","Externer Link"]
  },
  {
    id: 15,
    subject: "Microsoft Teams: Sie haben eine Sprachnachricht",
    senderName: "Teams Notifications",
    senderEmail: "no-reply@teams-voice-messages.com",
    preview: "Klicken zum Anhören.",
    bodyHtml: `
      <p>Neue Sprachnachricht (00:24)</p>
      <p><a href="http://teams-voice-play.example.com">Jetzt anhören</a></p>
    `,
    isPhish: true,
    tactics: ["Brand spoofing","Curiosity","External link"],
    explanation: "Fake-Teams Notification. Domain nicht Microsoft.",
    indicators: ["Nicht Microsoft-Domain","Reiner Klick-CTA","Kein Kontext"]
  },
  {
    id: 16,
    subject: "Terminvorschlag: Sprint Review – 08.01. 10:00",
    senderName: "Max Mustermann",
    senderEmail: "max.mustermann@company.com",
    preview: "Agenda im Text.",
    bodyHtml: `
      <p>Hi,</p>
      <p>passt dir der 08.01. um 10:00? Agenda: Demo, Feedback, Next Steps.</p>
      <p>LG<br/>Max</p>
    `,
    isPhish: false,
    tactics: ["Normal internal mail"],
    explanation: "Normale Abstimmung, kein ungewöhnlicher CTA.",
    indicators: ["Interne Domain","Plausibler Kontext","Kein Link/Anhang"]
  },
  {
    id: 17,
    subject: "FinanzOnline: Steuerrückzahlung verfügbar",
    senderName: "FinanzOnline",
    senderEmail: "refund@finanzonline-austria.info",
    preview: "Bankverbindung bestätigen.",
    bodyHtml: `
      <p>Ihre Steuerrückzahlung ist verfügbar.</p>
      <p>Bitte bestätigen Sie Ihre Bankverbindung:</p>
      <p><a href="http://finanzonline-refund.example.com">Bankdaten bestätigen</a></p>
    `,
    isPhish: true,
    tactics: ["Government spoofing","Data theft","Greed"],
    explanation: "Behörden-Spoof + Bankdatenabfrage.",
    indicators: ["Nicht-offizielle Domain","Bankdaten per Link","Lockangebot (Rückzahlung)"]
  },
  {
    id: 18,
    subject: "Quittung: Monatsabo – Januar",
    senderName: "CloudTool Billing",
    senderEmail: "billing@cloudtool.com",
    preview: "Quittung im Text enthalten.",
    bodyHtml: `
      <p>Danke für Ihre Zahlung.</p>
      <p>Betrag: 19,00 €<br/>Rechnungsnr.: CT-2026-01-00421</p>
      <p>Bei Fragen antworten Sie auf diese Mail.</p>
    `,
    isPhish: false,
    tactics: ["Receipt"],
    explanation: "Quittung ohne Login-Link/Attachment.",
    indicators: ["Kein Login erforderlich","Plausible Rechnungsdetails","Kein Druck"]
  },
  {
    id: 19,
    subject: "Neue Sicherheitsrichtlinie – QR-Code scannen",
    senderName: "IT Security",
    senderEmail: "it-security@company-verify.net",
    preview: "QR-Code bestätigen.",
    bodyHtml: `
      <p>Bitte bestätigen Sie die neue Sicherheitsrichtlinie durch Scannen des QR-Codes:</p>
      <p><img alt="QR" src="https://dummyimage.com/220x220/000/fff.png&text=QR+CODE"/></p>
    `,
    isPhish: true,
    tactics: ["Quishing (QR phishing)","Lookalike domain"],
    explanation: "QR-Phishing (Quishing) um Link-Checks zu umgehen + Domain nicht intern.",
    indicators: ["QR statt normalem Prozess","Domain nicht intern","Unklare Richtlinie"]
  },
  {
    id: 20,
    subject: "Reisekosten: Bitte Belege bis Montag einreichen",
    senderName: "Finance Team",
    senderEmail: "finance@company.com",
    preview: "Für Monatsabschluss fehlen Belege.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>für den Monatsabschluss benötigen wir fehlende Reisekosten-Belege bis Montag.</p>
      <p>Upload wie gewohnt im internen Tool.</p>
      <p>Danke!<br/>Finance</p>
    `,
    isPhish: false,
    tactics: ["Internal process"],
    explanation: "Plausible Prozessmail, keine externen Links.",
    indicators: ["Interne Domain","Kein externer Link","Normale Aufforderung"]
  },

  // Bonus: noch 2 mehr (macht’s realistischer)
  {
    id: 21,
    subject: "MFA-Reset erforderlich – 'Support' Ticket #8821",
    senderName: "Helpdesk",
    senderEmail: "helpdesk@company-secure-support.com",
    preview: "Bestätigen Sie Reset per Link.",
    bodyHtml: `
      <p>Wir haben ein Ticket zum MFA-Reset erstellt.</p>
      <p>Bitte bestätigen Sie innerhalb von 30 Minuten:</p>
      <p><a href="http://mfa-reset-confirm.example.com">Reset bestätigen</a></p>
    `,
    isPhish: true,
    tactics: ["MFA fatigue / reset lure","Urgency","Lookalike domain"],
    explanation: "Fake Helpdesk + kurze Frist + externer Bestätigungslink.",
    indicators: ["Unbekannte Support-Domain","Sehr kurze Frist","Externer Link"]
  },
  {
    id: 22,
    subject: "Dropbox: Speicher fast voll – Upgrade-Info",
    senderName: "Dropbox",
    senderEmail: "no-reply@dropboxmail.com",
    preview: "Nur Info, kein Login-Link.",
    bodyHtml: `
      <p>Hallo,</p>
      <p>Ihr Speicher ist fast voll. Sie können in der App ein Upgrade durchführen.</p>
      <p>Diese Nachricht enthält keinen Login-Link.</p>
    `,
    isPhish: false,
    tactics: ["Legit notification"],
    explanation: "Info ohne Login-Link. In echten Fällen immer direkt in die App/Website gehen, nicht über Links.",
    indicators: ["Keine Login-Aufforderung","Neutrale Sprache","Plausibler Absender"]
  }
];
