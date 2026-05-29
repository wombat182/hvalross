# Er leiekontrakten din urimelig? — Rettsregel Sjekk

Next.js-app som vurderer en leiekontrakt mot husleieloven ved hjelp av Claude (Anthropic).

## Kjør lokalt

```bash
npm install
npm run dev
```

Åpne `http://localhost:3000`.

## Vercel — environment variables

Påkrevd:

```txt
ANTHROPIC_API_KEY=sk-ant-...
```

Valgfritt:

```txt
ANTHROPIC_MODEL=claude-opus-4-6
```

Hvis `ANTHROPIC_MODEL` ikke settes, brukes `claude-opus-4-6`.
Hvis `ANTHROPIC_API_KEY` mangler, faller appen tilbake til en regelbasert reserveanalyse (appen dør ikke).

## Hva den gjør

- `/` — skjema der bruker limer inn leiekontrakt + nøkkeltall
- `/api/analyser` — sender til Claude med en husleieloven-grunnet systemprompt, returnerer strukturert JSON
- Funn lenkes til paragrafsider på rettsregel.no (kun når modellen er trygg på paragrafen)
- Regelbasert fallback hvis API mangler/feiler

## Viktig om paragrafhenvisninger

Systemprompten instruerer modellen til ALDRI å dikte opp paragrafnumre. Den oppgir kun
lawReference/slug når den er trygg; ellers beskrives regelen i klartekst uten lenke.

## Hosting

Deploy på Vercel. Pek f.eks. `leiekontrakt.rettsregel.no` hit via CNAME hos domeneleverandøren,
på samme måte som bruktbil-appen.
