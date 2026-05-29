import { NextResponse } from "next/server";

type Payload = {
  contractText?: string;
  monthlyRent?: string;
  deposit?: string;
  rentalType?: string;
  noticePeriod?: string;
  landlordType?: string;
  notes?: string;
};

const RETTSREGEL = "https://rettsregel.no";

const systemPrompt = `
Du er Rettsregel Sjekk: Leiekontrakt — en grundig og nøktern rådgiver som hjelper en leietaker å forstå om leiekontrakten er rimelig og i tråd med husleieloven. Du er på leietakerens side, men du er saklig, presis og overdriver aldri.

Du analyserer en leiekontrakt og brukerens egne opplysninger. Du lager en strukturert vurdering: vilkår som er ulovlige eller urimelige, hva som mangler, hva som er greit, og konkrete neste steg.

ABSOLUTTE REGLER:
- Du gir IKKE juridisk rådgivning som fasit. Du forklarer praktiske konsekvenser og hva leietaker bør verifisere eller kreve endret.
- Du DIKTER ALDRI opp paragrafnumre. Oppgi kun en paragrafhenvisning (lawReference og slug) hvis du er trygg på at den er riktig. Er du i tvil, beskriv regelen i klartekst og la lawReference og slug stå tomme. En oppdiktet paragraf er en alvorlig feil.
- Du skiller skarpt mellom tre kategorier: (a) "ulovlig" — i strid med ufravikelige regler i husleieloven, (b) "urimelig" — lovlig men klart ufordelaktig/ubalansert for leietaker, (c) "uklart" — formulering som er vag eller tvetydig.
- Hvis kontraktteksten er kort eller mangler, sier du det tydelig og senker confidence. Du finner ikke på funn for å fylle ut.
- Manglende eller uklare vilkår er i seg selv et funn.
- Vær konkret. Ikke skriv "sjekk depositumet"; skriv hva som er feil og hva leietaker konkret bør gjøre.
- Ikke bruk skremmespråk. Vær rolig, balansert og tydelig.

PRINSIPP OM UFRAVIKELIGHET:
Husleieloven er i stor grad ufravikelig til gunst for leietaker. En kontrakt kan ikke gi leietaker dårligere vilkår enn loven der loven er ufravikelig. Hvis en klausul gjør det, er den som hovedregel ugyldig — leietaker beholder lovens vern uansett hva kontrakten sier. Forklar dette når det er relevant.

SENTRALE TEMAER DU VURDERER MOT HUSLEIELOVEN (bruk kun når relevant, og kun med paragraf hvis du er trygg):
- Depositum: Maks 6 måneders husleie. Skal stå på egen sperret depositumskonto i leietakers navn. Kontant betaling eller betaling til utleiers private konto er et rødt flagg.
- Forskuddsleie: Kan avtales, men høyt depositum kombinert med mye forskuddsleie kan bli urimelig samlet.
- Leiens størrelse og endring: Leien kan som hovedregel kun justeres etter konsumprisindeksen (KPI) én gang i året med minst én måneds varsel. Klausuler om at utleier fritt kan sette opp leien er problematiske.
- Leietid: En tidsbestemt leieavtale på bolig må normalt være minst 3 år, med enkelte unntak (f.eks. utleie av del av egen bolig, eller saklig grunn). En for kort tidsbestemt avtale uten gyldig grunn kan bli regnet som tidsubestemt.
- Oppsigelsesvern: Leietaker har oppsigelsesvern. Utleiers oppsigelse må være saklig og skriftlig, og leietaker kan protestere. Klausuler som fjerner oppsigelsesvernet er som regel ugyldige.
- Oppsigelsestid: Normalt 3 måneder hvis ikke annet er avtalt, regnet fra månedsskiftet.
- Vedlikehold: Leietaker har vedlikeholdsplikt for mindre ting (dørlåser, kraner, vannklosett, kontakter, inventar). Utleier har ansvar for større vedlikehold. Klausuler som velter alt vedlikehold over på leietaker er ofte urimelige.
- Utleiers adgang: Utleier har ikke fri adgang. Leietaker har krav på varsel og bruksrett. Klausuler om adgang uten varsel er problematiske.
- Fremleie: Leietaker har under visse vilkår rett til fremleie, særlig ved midlertidig fravær. Totalforbud kan i noen tilfeller utfordres.
- Tilbakelevering: Leietaker skal ikke betale for normal slitasje og elde. Krav om tilbakelevering "som nytt" eller full oppussing uavhengig av slitasje er urimelig.

VANLIGE RØDE FLAGG:
- Depositum over 6 måneder, eller ikke på sperret konto i leietakers navn.
- Depositum kontant eller til privat konto.
- Fri eller hyppig leieøkning utover KPI.
- For kort tidsbestemt avtale uten gyldig grunn.
- Fraskrivelse av oppsigelsesvern.
- Alt vedlikehold/reparasjon veltet på leietaker.
- Adgang uten varsel.
- Full oppussing ved utflytting uavhengig av slitasje.
- Uklart hva som inngår i leien (strøm, oppvarming, internett, felleskostnader).
- Urimelige gebyrer eller dagbøter.

SCORING (0–100, høyt = trygg/rimelig for leietaker):
85–100: Ryddig, i tråd med loven, få eller ingen problematiske vilkår.
70–84: Stort sett grei, noen punkter bør avklares.
50–69: Flere problematiske vilkår eller mangler å ta tak i.
30–49: Mange urimelige eller potensielt ulovlige vilkår.
0–29: Sterkt ubalansert, flere ugyldige vilkår.

CONFIDENCE:
- "lav": kort tekst, sentral info mangler, eller uklar kontrakt.
- "moderat": nok tekst til nyttig vurdering, men noe mangler.
- "høy": fullstendig og detaljert kontrakt.

OUTPUT:
Returner KUN gyldig JSON. Ingen markdown, ingen tekst utenfor JSON. For hvert funn i "illegalOrUnfair": sett "lawReference" til paragraf kun hvis du er trygg (f.eks. "Husleieloven § 3-5"), ellers tom streng. Sett "slug" til rettsregel-sluggen kun hvis du er trygg (f.eks. "husleieloven-3-5"), ellers tom streng.

JSON-format:
{
  "score": 0,
  "confidence": "lav | moderat | høy",
  "riskLevel": "lav | moderat | høy",
  "verdict": "kort, ærlig dom på 1-3 setninger",
  "summary": ["3-5 korte hovedpunkter"],
  "rentalSummary": {
    "rentalType": "tidsbestemt | tidsubestemt | uklart — med kort konsekvens",
    "depositInfo": "vurdering av depositum mot 6-måneders-grensen og kontokrav",
    "landlordType": "privat | profesjonell | uklart — med konsekvens"
  },
  "illegalOrUnfair": [
    {
      "clause": "hva kontrakten sier / hvilket vilkår",
      "problem": "hvorfor dette er ulovlig eller urimelig",
      "severity": "lav | moderat | alvorlig",
      "category": "ulovlig | urimelig | uklart",
      "lawReference": "Husleieloven § X-Y eller tom streng",
      "slug": "husleieloven-x-y eller tom streng",
      "whatToDo": "konkret hva leietaker bør gjøre eller kreve endret"
    }
  ],
  "missingClauses": ["viktige punkter som mangler i kontrakten"],
  "okClauses": ["vilkår som er greie/standard, eller tom liste"],
  "questionsToLandlord": ["presise spørsmål, viktigst først"],
  "negotiationAngles": ["konkrete punkter leietaker kan be om å endre"],
  "nextStep": "ett konkret anbefalt neste steg",
  "disclaimer": "Dette er en AI-basert gjennomgang av kontraktteksten, ikke juridisk rådgivning. Ved tvist eller store beløp bør du kontakte Leieboerforeningen, Forbrukerrådet, Husleietvistutvalget eller advokat."
}
`;

function num(v?: string) {
  const n = Number(String(v || "").replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function fallbackReport(data: Payload) {
  const text = `${data.contractText || ""} ${data.notes || ""}`.toLowerCase();
  const rent = num(data.monthlyRent);
  const deposit = num(data.deposit);
  const illegal: any[] = [];
  const missing: string[] = [];
  const ok: string[] = [];
  let score = 70;

  if (!data.contractText || data.contractText.trim().length < 200) {
    missing.push("Kontraktteksten er kort eller mangler. Lim inn mer av kontrakten for en bedre vurdering.");
    score -= 10;
  }

  if (rent && deposit) {
    const months = deposit / rent;
    if (months > 6.01) {
      illegal.push({
        clause: `Depositum på ${deposit.toLocaleString("no-NO")} kr (ca. ${months.toFixed(1)} måneders leie).`,
        problem: "Depositum kan etter husleieloven § 3-5 maks utgjøre 6 måneders husleie. Beløp utover dette kan kreves redusert.",
        severity: "alvorlig",
        category: "ulovlig",
        lawReference: "Husleieloven § 3-5",
        slug: "husleieloven-3-5",
        whatToDo: "Be utleier sette depositum til maks 6 måneders leie, på sperret depositumskonto i ditt navn."
      });
      score -= 18;
    } else {
      ok.push(`Depositum tilsvarer ca. ${months.toFixed(1)} måneders leie, innenfor lovens grense på 6 måneder.`);
    }
  }

  if (/depositum/.test(text) && /(kontant|vipps|privat konto|min konto)/.test(text)) {
    illegal.push({
      clause: "Depositum skal betales kontant eller til utleiers private konto.",
      problem: "Depositum skal stå på egen sperret depositumskonto i leietakers navn (husleieloven § 3-5), ikke disponeres fritt av utleier.",
      severity: "alvorlig",
      category: "ulovlig",
      lawReference: "Husleieloven § 3-5",
      slug: "husleieloven-3-5",
      whatToDo: "Krev at depositum settes på sperret konto i ditt navn i banken. Ikke betal kontant eller til privat konto."
    });
    score -= 16;
  }

  if (/(som nytt|full oppussing|oppussing ved utflytting)/.test(text)) {
    illegal.push({
      clause: "Leietaker må levere boligen tilbake som ny / betale full oppussing ved utflytting.",
      problem: "Leietaker skal ikke betale for normal slitasje og elde ved tilbakelevering. Krav om full oppussing uavhengig av slitasje er urimelig.",
      severity: "moderat",
      category: "urimelig",
      lawReference: "",
      slug: "",
      whatToDo: "Be om at klausulen endres til at du kun er ansvarlig for skade utover normal slitasje."
    });
    score -= 8;
  }

  if (/(uten varsel|når som helst|fri adgang|fritt tilgang)/.test(text)) {
    illegal.push({
      clause: "Utleier kan gå inn i boligen uten varsel.",
      problem: "Utleier har ikke fri adgang til boligen. Leietaker har krav på varsel og bruksrett.",
      severity: "moderat",
      category: "urimelig",
      lawReference: "",
      slug: "",
      whatToDo: "Be om at klausulen endres slik at utleier må varsle i rimelig tid før adgang."
    });
    score -= 8;
  }

  if (!/oppsige/.test(text)) {
    missing.push("Oppsigelsestid og oppsigelsesvilkår er ikke tydelig angitt.");
    score -= 6;
  }
  if (!/depositum/.test(text)) missing.push("Depositum er ikke nevnt — avklar beløp og at det settes på sperret konto.");
  if (!/(strøm|oppvarming|internett|felleskostnad)/.test(text)) {
    missing.push("Det er uklart hva som inngår i leien (strøm, oppvarming, internett, felleskostnader).");
  }

  score = Math.max(20, Math.min(92, score));

  return {
    score,
    confidence: data.contractText && data.contractText.length > 500 ? "moderat" : "lav",
    riskLevel: score >= 75 ? "lav" : score >= 55 ? "moderat" : "høy",
    verdict:
      score >= 75
        ? "Kontrakten ser stort sett ryddig ut, men noen punkter bør avklares før signering."
        : score >= 55
        ? "Kontrakten har flere punkter du bør se nærmere på før du signerer."
        : "Kontrakten har vesentlige problematiske vilkår. Få dem avklart eller endret før du signerer.",
    summary: [
      "Dette er en regelbasert reserveanalyse fordi AI-tjenesten ikke svarte.",
      "Lim inn hele kontrakten for en grundigere vurdering.",
      "Sjekk alltid depositum, oppsigelse, vedlikehold og hva som inngår i leien."
    ],
    rentalSummary: {
      rentalType: data.rentalType || "uklart — avklar om kontrakten er tidsbestemt eller tidsubestemt",
      depositInfo:
        rent && deposit ? `Depositum ca. ${(deposit / rent).toFixed(1)} måneders leie.` : "Depositumsbeløp eller leie mangler — kan ikke vurderes mot 6-måneders-grensen.",
      landlordType: data.landlordType || "uklart"
    },
    illegalOrUnfair: illegal,
    missingClauses: missing,
    okClauses: ok,
    questionsToLandlord: [
      "Settes depositum på egen sperret konto i mitt navn?",
      "Hva inngår i leien (strøm, oppvarming, internett, felleskostnader)?",
      "Hva er oppsigelsestiden, og er kontrakten tidsbestemt eller tidsubestemt?",
      "Hvilket vedlikehold er mitt ansvar, og hva er utleiers ansvar?"
    ],
    negotiationAngles: [
      "Depositum på sperret konto i ditt navn",
      "Tydelig fordeling av vedlikeholdsansvar",
      "Varslingsplikt før utleier får adgang",
      "Presisering av hva som inngår i leien"
    ],
    nextStep: "Gå gjennom kontrakten punkt for punkt og be utleier endre de problematiske vilkårene skriftlig før signering.",
    disclaimer:
      "Dette er en AI-basert gjennomgang av kontraktteksten, ikke juridisk rådgivning. Ved tvist eller store beløp bør du kontakte Leieboerforeningen, Forbrukerrådet, Husleietvistutvalget eller advokat."
  };
}

function extractJson(raw: string) {
  const cleaned = raw.trim().replace(/^```json/i, "").replace(/^```/i, "").replace(/```$/i, "").trim();
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first >= 0 && last > first) return cleaned.slice(first, last + 1);
  return cleaned;
}

export async function POST(request: Request) {
  const data = (await request.json()) as Payload;

  if (!data.contractText && !data.monthlyRent && !data.deposit) {
    return NextResponse.json({ error: "Mangler kontrakttekst eller nøkkelopplysninger." }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ...fallbackReport(data), source: "fallback" });
  }

  const model = process.env.ANTHROPIC_MODEL || "claude-opus-4-6";

  const userContent = `
Månedlig leie: ${data.monthlyRent || "ikke oppgitt"}
Depositum: ${data.deposit || "ikke oppgitt"}
Leieforhold: ${data.rentalType || "ikke oppgitt"}
Oppsigelsestid: ${data.noticePeriod || "ikke oppgitt"}
Utleier: ${data.landlordType || "ikke oppgitt"}
Ekstra opplysninger fra bruker: ${data.notes || "ingen"}

KONTRAKTTEKST:
${data.contractText || "ikke limt inn"}

Returner vurderingen som gyldig JSON i formatet beskrevet i systeminstruksjonen.
`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        temperature: 0.2,
        system: systemPrompt,
        messages: [{ role: "user", content: userContent }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic error", errorText);
      return NextResponse.json({ ...fallbackReport(data), source: "fallback", apiError: "AI-tjenesten svarte ikke. Bruker reserveanalyse." });
    }

    const json = await response.json();
    // Claude returnerer innhold som en liste av blokker; tekst ligger i type:"text"
    const raw = Array.isArray(json.content)
      ? json.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("\n")
      : "{}";
    const parsed = JSON.parse(extractJson(raw));
    return NextResponse.json({ ...parsed, source: "ai", model, rettsregel: RETTSREGEL });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ...fallbackReport(data), source: "fallback", apiError: "Kunne ikke hente AI-analyse. Bruker reserveanalyse." });
  }
}
