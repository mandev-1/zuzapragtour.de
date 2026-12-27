# Zuzana Manová — AIDA Landing Page (prototype)

This is a responsive, static German-language landing page based on the original AIDA storyboard (`zuzana_funnel_handoff`), implemented as plain HTML/CSS/JavaScript.

## Run

Open `index.html` in your browser or serve the folder as a static website, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Behavior

- Responsive navigation for desktop and mobile.
- Four AIDA stages: Attention (hero), Interest (tour selection), Desire (guide profile/trust), Action (inquiry form).
- Tour buttons prefill the inquiry form.
- Form validates key fields and creates a **draft in the visitor's default email client** addressed to `zuzanamanova@email.cz`.
- This demo does **not** deliver forms to a backend, persist inquiries, or confirm bookings. The visitor must actually send the generated email; browser/email-client support varies.
- Imagery is referenced from the existing `mandev-1/zuzapragtour.de` GitHub repository. Internet access is required for images and webfonts. To host in the Next.js site, change these URLs to the local `/images/...` assets that already exist.

## Deployment notes

This does **not** modify or deploy to the GitHub repository or the existing live site. Before using it as the live homepage, integrate into the Next.js `prague-tour-guide/` app, connect its form to the existing production submission/CRM pipeline, verify the links and content, add applicable legal terms, and ensure any analytics follow the project's consent policy. Do not claim that an inquiry email has been sent merely because the email client was opened.

## Files

- `index.html`: Semantic responsive landing page content and assets references.
- `styles.css`: Visual design, typography and responsive breakpoints.
- `script.js`: Mobile navigation, tour prefill, form validation, email draft.
