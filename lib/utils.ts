import * as Linking from "expo-linking";

export function getFormattedTimeFromDate(isoDateString: string | Date): string {
  const now = new Date();

  const date = isoDateString instanceof Date ? isoDateString : new Date(isoDateString);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date provided");
  }

  const diffTime = Math.abs(now.getTime() - date.getTime());

  const diffMinutes = Math.floor(diffTime / (1000 * 60));

  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));

  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "Just now";

  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;

  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;

  if (diffDays === 1) return "1 day ago";

  return `${diffDays} days ago`;
}

export function getFormattedScore(score: number): string {
  return (score * 100).toFixed(2);
}

export function getVideoUrl(url: string): string {
  return `${process.env.EXPO_PUBLIC_SERVER_URL!}/${url}`;
}

export function getScreenshotUrl(url: string): string {
  return url.replace("http://127.0.0.1:54321", process.env.EXPO_PUBLIC_STORAGE_URL!);
}

export function formatTimestamp(seconds: number): string {
  if (seconds < 0) seconds = 0;

  const mins = Math.floor(seconds / 60);

  const secs = Math.floor(seconds % 60);

  const minutesStr = String(mins).padStart(2, "0");

  const secondsStr = String(secs).padStart(2, "0");

  return `${minutesStr}:${secondsStr}`;
}

export function getFirstNCharacters(text: string, n: number): string {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error("Number of characters cannot be negative");
  }

  if (n === 0) {
    return "";
  }

  if (text.length <= n) {
    return text;
  }

  return text.substring(0, n) + "...";
}

export function extractCountryFromWhois(whoisData: any): string {
  if (!whoisData) return "WORLD";

  for (const sectionKey of Object.keys(whoisData)) {
    const sectionData = whoisData[sectionKey];

    if (sectionData && typeof sectionData === "object") {
      const country =
        sectionData.country ||
        sectionData.Country ||
        sectionData.registrant_country ||
        sectionData["Registrant Country"];

      if (country) {
        const countryStr = country.toString().toUpperCase();

        if (countryStr === "US" || countryStr === "USA" || countryStr === "UNITED STATES") {
          return "US";
        }

        const euCountries = [
          "AT",
          "BE",
          "BG",
          "HR",
          "CY",
          "CZ",
          "DK",
          "EE",
          "FI",
          "FR",
          "DE",
          "GR",
          "HU",
          "IE",
          "IT",
          "LV",
          "LT",
          "LU",
          "MT",
          "NL",
          "PL",
          "PT",
          "RO",
          "SK",
          "SI",
          "ES",
          "SE",
          "AUSTRIA",
          "BELGIUM",
          "BULGARIA",
          "CROATIA",
          "CYPRUS",
          "CZECHIA",
          "DENMARK",
          "ESTONIA",
          "FINLAND",
          "FRANCE",
          "GERMANY",
          "GREECE",
          "HUNGARY",
          "IRELAND",
          "ITALY",
          "LATVIA",
          "LITHUANIA",
          "LUXEMBOURG",
          "MALTA",
          "NETHERLANDS",
          "POLAND",
          "PORTUGAL",
          "ROMANIA",
          "SLOVAKIA",
          "SLOVENIA",
          "SPAIN",
          "SWEDEN",
        ];

        if (euCountries.includes(countryStr)) {
          return "EU";
        }
      }
    }
  }

  return "WORLD";
}

export function extractEmailFromWhois(whoisData: any): string {
  if (!whoisData) return "";

  const emails: string[] = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (const sectionKey of Object.keys(whoisData)) {
    const sectionData = whoisData[sectionKey];

    if (sectionData && typeof sectionData === "object") {
      for (const fieldKey of Object.keys(sectionData)) {
        const fieldValue = sectionData[fieldKey];

        if (fieldKey.toLowerCase().includes("email") && fieldValue) {
          const emailStr = fieldValue.toString().trim();

          if (emailRegex.test(emailStr) && !emails.includes(emailStr)) {
            emails.push(emailStr);
          }
        }
      }
    }
  }

  return emails.length > 0 ? emails.join(",") : "";
}

export function openLegalMail(
  imageUrl: string,
  domain: string,
  websiteUrl: string,
  mailToAddress: string | string[],
  region: "US" | "EU" | "WORLD" = "WORLD",
): void {
  let subject = "";
  let body = "";

  switch (region) {
    case "US":
      subject = `FORMAL NOTICE: Unauthorized Use of Image - Immediate Removal Required`;
      body = `To the Site Administrator / Legal Department,

This is a formal notice regarding unauthorized use of my image on your website.

UNAUTHORIZED CONTENT:
Domain: ${domain}
Page URL: ${websiteUrl}
Image URL: ${imageUrl}

ISSUE:
You are displaying an image of me without my knowledge or consent. I have never authorized you or any third party to use, reproduce, or display this image.

LEGAL BASIS FOR REMOVAL:
Under state privacy and publicity rights laws, unauthorized commercial use of an individual's likeness may constitute a violation of personal rights. Additionally, this may raise concerns under the Digital Millennium Copyright Act if I hold copyright to the original image.

REQUIRED ACTION:
You must remove this image immediately and completely from:
- All live pages on your website
- Cached versions and CDN storage
- Any backup or archive systems that serve public content

DEADLINE: 5 business days from the date of this notice.

CONFIRMATION REQUIRED:
Reply to this email confirming:
1. Date and time of removal
2. Steps taken to prevent re-publication

CONSEQUENCES OF NON-COMPLIANCE:
Failure to remove this content will result in:
- Potential involvement of legal counsel
- Documentation of non-compliance for any future proceedings

I expect this matter to be resolved promptly and professionally.

[Your Name]
[Your Email Address]
${new Date().toLocaleDateString()}`;
      break;

    case "EU":
      subject = `FORMAL NOTICE: GDPR Erasure Request & Unauthorized Image Use`;
      body = `To the Data Controller / Data Protection Officer / Site Administrator,

This is a formal data subject request under the General Data Protection Regulation (GDPR).

PERSONAL DATA TO BE ERASED:
Domain: ${domain}
Page URL: ${websiteUrl}
Image URL: ${imageUrl}

LEGAL REQUEST:
Under Article 17 of the GDPR (Right to Erasure), I formally request immediate deletion of the above image containing my personal data (facial image/likeness).

GROUNDS FOR ERASURE:
- I have not provided consent for processing of this image (Art. 17(1)(a))
- I object to the processing and there are no overriding legitimate grounds (Art. 21)
- The personal data has been unlawfully processed (Art. 17(1)(d))

If you claim a lawful basis under Article 6, you must provide specific documentation of:
- Which legal basis applies (consent, contract, legitimate interest, etc.)
- Evidence supporting that basis
- How you obtained this image lawfully

MANDATORY ACTIONS REQUIRED:
1. Complete erasure from all systems (live site, backups, CDN, databases)
2. Written confirmation of deletion sent to this email
3. If shared with third parties: notification to those parties (Art. 19 GDPR)

DEADLINE: You must respond within 1 month as required by Article 12(3) GDPR.

FAILURE TO COMPLY:
If you do not respond or refuse without valid grounds, I will:
- File a complaint with the Data Protection Authority
- Document this violation for potential regulatory action
- Consider additional legal remedies available under GDPR

Under GDPR Article 82, data subjects have the right to compensation for material or non-material damage caused by GDPR violations.

I expect full compliance with this lawful request.

[Your Name]
[Your Email Address]
${new Date().toLocaleDateString()}`;
      break;

    case "WORLD":
      subject = `FORMAL NOTICE: Unauthorized Image Use - Removal Required`;
      body = `To the Site Administrator / Legal Department,

This is formal notice that your website is displaying my image without authorization.

UNAUTHORIZED CONTENT:
Domain: ${domain}
Page URL: ${websiteUrl}
Image URL: ${imageUrl}

ISSUE:
You have published an image of me without my permission. I have never authorized this use and demand immediate removal.

LEGAL GROUNDS:
- Privacy rights: Unauthorized use of personal images
- Potential copyright infringement (if I own the original photograph)
- Violation of platform Terms of Service regarding user-uploaded content
- Possible breach of data protection laws in your jurisdiction

REQUIRED ACTION:
Immediate and permanent removal of this image from:
- Your website and all associated pages
- Server storage, backups, and content delivery networks
- Any cached or archived versions accessible to the public

DEADLINE: 5 business days from receipt of this notice.

CONFIRMATION:
You must reply to this email with:
1. Confirmation of removal with timestamp
2. Explanation of how this image was obtained
3. Assurance it will not be re-published

NON-COMPLIANCE CONSEQUENCES:
If you fail to remove this content, I will immediately:
- File complaints with internet watchdog organizations
- Submit URL removal requests to major search engines
- Pursue all available legal remedies

This is a serious matter. I expect prompt professional resolution.

[Your Name]
[Your Email Address]
${new Date().toLocaleDateString()}`;
      break;
  }

  const mailtoLink = `mailto:${mailToAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  Linking.openURL(mailtoLink);
}

export function openNGOEmail({
  emailTo,
  orgName,
  imageUrl,
}: {
  emailTo: string;
  orgName: string;
  imageUrl: string;
}) {
  const subject = "Request for Assistance with Unauthorized Image Takedown";

  const body = `Dear ${orgName} Team,

I hope this message finds you well. I am reaching out to request your assistance with removing my personal image from a website that has not responded to my takedown request.

I discovered my image being used without my consent on the following website. Despite my efforts to contact them directly and request removal, they have either ignored my request or refused to take action.

Image to takedown: ${imageUrl}

I would be extremely grateful if ${orgName} could help me in this matter. I understand the important work you do in protecting digital rights, and I appreciate any guidance or support you can provide.

Please let me know if you need any additional information from my side.

Thank you very much for your time and assistance.

Warm regards,
[Your_Name]`;

  Linking.openURL(
    `mailto:${emailTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  );
}
