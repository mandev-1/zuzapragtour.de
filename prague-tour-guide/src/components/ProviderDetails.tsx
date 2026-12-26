import React from 'react';
import { BRAND } from '../brand';

const link = 'font-medium text-burgundy underline underline-offset-2';

export function ProviderDetails({ de }: { de: boolean }) {
  return (
    <div className="space-y-4 font-body text-[1.05rem] leading-[1.75] text-ink-soft">
      <address className="not-italic">
        <strong className="text-ink">{BRAND.personName}</strong> · {BRAND.siteName}<br />
        Na vápence 2443/25, Žižkov<br />
        130 00 Praha 3, {de ? 'Tschechien' : 'Czech Republic'}
      </address>
      <p>
        {de ? 'Einzelunternehmerin im tschechischen Gewerberegister' : 'Sole trader in the Czech trade licensing register'} (Živnostenský rejstřík)<br />
        {de ? 'Unternehmensnummer' : 'Business ID'} (IČO) <a className={link} href="https://ares.gov.cz/ekonomicke-subjekty?ico=18897398" rel="noreferrer">18897398</a>
      </p>
      <p>
        <a className={link} href={`mailto:${BRAND.email}`}>{BRAND.email}</a><br />
        {de ? 'Telefon' : 'Phone'} / WhatsApp <a className={link} href={`tel:${BRAND.phoneRaw}`}>{BRAND.phone}</a>
      </p>
    </div>
  );
}

export function DisputeResolution({ de }: { de: boolean }) {
  return (
    <p className="font-body text-[1.05rem] leading-[1.75] text-ink-soft">
      {de
        ? 'Wenn wir einen Streit über eine gebuchte Führung nicht direkt klären können, können Sie als Verbraucher eine außergerichtliche Streitbeilegung bei der tschechischen Handelsinspektion beantragen.'
        : 'If we cannot resolve a dispute about a booked tour directly, you can apply as a consumer to the Czech Trade Inspection Authority for out-of-court dispute resolution.'}{' '}
      <a className={link} href="https://coi.gov.cz/INFORMACE-O-ADR/" rel="noreferrer">Česká obchodní inspekce (ČOI) · {de ? 'Informationen und Antrag' : 'Information and application'}</a>
    </p>
  );
}
