export interface MailServerPreset {
  id: string;
  name: string;
  imapHost: string;
  imapPort: number;
  pop3Host: string;
  pop3Port: number;
  notes: string;
}

export const MAIL_SERVER_PRESETS: readonly MailServerPreset[] = [
  {
    id: "gmail",
    name: "Gmail (App Password)",
    imapHost: "imap.gmail.com",
    imapPort: 993,
    pop3Host: "pop.gmail.com",
    pop3Port: 995,
    notes: "Enable 2-Step Verification and generate a 16-character App Password.",
  },
  {
    id: "outlook",
    name: "Outlook / Microsoft 365",
    imapHost: "outlook.office365.com",
    imapPort: 993,
    pop3Host: "outlook.office365.com",
    pop3Port: 995,
    notes: "Requires IMAP/POP access enabled on your Microsoft account (use an app password if MFA is enabled).",
  },
  {
    id: "qq",
    name: "QQ Mail",
    imapHost: "imap.qq.com",
    imapPort: 993,
    pop3Host: "pop.qq.com",
    pop3Port: 995,
    notes: "Enable IMAP/POP3 in Settings -> Account and use the generated 16-character authorization code.",
  },
  {
    id: "netease-163",
    name: "163 Mail",
    imapHost: "imap.163.com",
    imapPort: 993,
    pop3Host: "pop.163.com",
    pop3Port: 995,
    notes: "Enable IMAP/POP3 in Settings -> POP3/SMTP/IMAP and use the client authorization code. Hosts send RFC 2971 ID after LOGIN.",
  },
  {
    id: "icloud",
    name: "iCloud Mail",
    imapHost: "imap.mail.me.com",
    imapPort: 993,
    pop3Host: "",
    pop3Port: 995,
    notes: "Generate an app-specific password at account.apple.com (IMAP only).",
  },
  {
    id: "fastmail",
    name: "Fastmail",
    imapHost: "imap.fastmail.com",
    imapPort: 993,
    pop3Host: "pop.fastmail.com",
    pop3Port: 995,
    notes: "Create an app password in Settings -> Privacy & Security -> Integrations.",
  },
  {
    id: "custom",
    name: "Custom TLS Server",
    imapHost: "",
    imapPort: 993,
    pop3Host: "",
    pop3Port: 995,
    notes: "TLS is mandatory (default IMAP 993 / POP3 995).",
  },
];
