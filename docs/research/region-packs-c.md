# Region packs, group c

Countries: CH, AT, SE, NO, DK, PL, AE, ZA. All rules below were read on official government or regulator pages in this session (December 2026). Deadlines that move from year to year are user-entered `date` fields, and the usual date appears in `summary`. Inspection intervals that depend on vehicle age use an `expiry` schedule, with the regular interval as `renewEveryMonths`.

## Switzerland (CH)

- `tax.ch_steuererklaerung`: the yearly tax return. Each canton sets its own deadline, so the date is entered by the user, and the summary gives 31 March as an example.
  - Fribourg: due 31 March, extended to 30 June for CHF 20. https://www.fr.ch/de/find/kstv/news/31-maerz-2025-frist-fuer-die-abgabe-der-steuererklaerung-natuerlicher-personen
  - Basel-Stadt: due 31 March, free extension to 30 September. https://www.bs.ch/news/2022-abgabefrist-der-steuererklaerung-2021-endet-am-31-maerz-2022-frist-erstrecken
- `vehicle.ch_mfk`: the periodic vehicle inspection (MFK). New vehicles are first inspected after 5 years, then 3 years later, then every 2 years. The cantonal road traffic office sends a written notice. `expiry` schedule, renewEveryMonths 24.
  - https://ch.ch/de/fahrzeuge-und-verkehr/autos-und-andere-fahrzeuge/fahrzeugprufung
  - Aargau lists passenger cars at 2 years and cites VTS Art. 33 Abs. 2 Bst. d: https://www.ag.ch/de/themen/mobilitaet-verkehr/strassenverkehr/fahrzeuge/fahrzeugpruefung/pruefungsintervalle

## Austria (AT)

- `tax.at_einkommensteuer`: the income tax return (Einkommensteuererklärung). Due 30 April of the following year on paper, or 30 June through FinanzOnline. Extensions are possible on a justified request. The date is entered by the user. https://www.usp.gv.at/themen/steuern-finanzen/einkommensteuer-ueberblick/weitere-informationen-est/einkommensteuererklaerung.html
- `vehicle.at_pickerl`: the §57a inspection ("Pickerl"). For M1 cars the rule is 3-2-1: first after 3 years, then 2 years later, then every year. The inspection is allowed from one month before to four months after the due month. renewEveryMonths 12. https://www.oesterreich.gv.at/en/themen/mobilitaet/kfz/Seite.060500

## Sweden (SE)

- `tax.se_deklaration`: the income tax return. Due 4 May in 2026, or 1 June with an extension (anstånd). The date is entered by the user. https://www.skatteverket.se/privat/deklaration/datumfordeklarationen2026
- `vehicle.se_besiktning`: the periodic inspection (kontrollbesiktning) for cars up to 3,500 kg. First within 36 months of the month the car entered traffic, second within 24 months, then within 14 months of the previous inspection. renewEveryMonths 14. https://www.transportstyrelsen.se/sv/vagtrafik/fordon/aga-kopa-eller-salja-fordon/fordonsbesiktning/besiktningsregler/personbil-och-lastbil-som-inte-overstiger-3500-kg-i-totalvikt

## Norway (NO)

- `tax.no_skattemelding`: the tax return (skattemelding). Due 30 April for persons and 31 May for businesses. You can apply for a one-month extension. The date is entered by the user. https://www.skatteetaten.no/skjema/utsatt-frist-levering-av-skattemeldingen-naringsdrivende/
- `vehicle.no_eu_kontroll`: the periodic inspection (EU-kontroll). Passenger cars must be approved within 4 years of first registration, then at least every 2 years. renewEveryMonths 24. https://www.vegvesen.no/nn/koyretoy/eige-og-vedlikehalde/eu-kontroll/nar-kan-du-ta-eu-kontroll/

## Denmark (DK)

- `tax.dk_aarsopgoerelse`: the deadline to check and correct the tax assessment (årsopgørelse). It is normally 1 May, but was extended to 20 May for 2026. People who must file a full return (oplysningsskema), such as the self-employed, have until 1 July. The date is entered by the user.
  - https://skat.dk/en-us/individuals/tax-assessment-notice/tax-assessment-notice-aarsopgoerelse
  - https://skat.dk/borger/aarsopgoerelse-forskudsopgoerelse-og-indkomst/aarsopgoerelse/aarsopgoerelsen-hvornaar-sker-hvad
- `vehicle.dk_syn`: the periodic inspection (syn). The first is 4 years after first registration, then every 2 years for ordinary cars and vans. renewEveryMonths 24. https://www.borger.dk/transport-trafik-rejser/biler-og-koerekort/biler/bilsyn

## Poland (PL)

- `tax.pl_pit`: the annual PIT return. Due 30 April. In Twój e-PIT, a PIT-37 or PIT-38 that the taxpayer has not filed or rejected is accepted automatically after the deadline. The date is entered by the user. https://www.podatki.gov.pl/aktualnosci/dzis-ostatni-dzien-na-rozliczenie-pit
- Left out: the periodic vehicle inspection (badanie techniczne, Art. 81 Prawo o ruchu drogowym). The official consolidated texts on sejm.gov.pl and eli.gov.pl were cut off before Art. 81 when fetched, and api.sejm.gov.pl is blocked by the proxy. The only official page found (a police notice) covered mopeds only. The usual 3-5-yearly rule was therefore not verified.

## United Arab Emirates (AE)

- `documents.ae_emirates_id`: Emirates ID renewal. You have 30 days after expiry to renew, and late fines apply after that. There is no fixed interval, because validity follows residency. https://u.ae/en/information-and-services/visa-and-emirates-id/emirates-id/renewing-emirates-id-
- `vehicle.ae_registration`: yearly vehicle registration (Mulkiya). Registration is valid for up to 12 months and can be renewed up to 150 days before expiry. There is a 30-day grace period, and insurance must be valid. These rules are Dubai RTA's. renewEveryMonths 12. https://www.rta.ae/wps/portal/rta/ae/home/rta-services/service-details?serviceId=582

## South Africa (ZA)

- `tax.za_income_tax_return`: the ITR12 return in filing season. SARS sets the dates each year. For 2026, non-provisional taxpayers file 13 July to 23 October 2026, and provisional taxpayers by 22 January 2027. The date is entered by the user. https://www.sars.gov.za/types-of-tax/personal-income-tax/filing-season/
- `vehicle.za_licence_disc`: the motor vehicle licence (disc), renewed every year. There is a 21-day grace period after expiry, then penalties apply. renewEveryMonths 12. https://www.gov.za/services/register-motor-vehicle/renew-motor-vehicle-licence

## Other things left out

- Broadcasting fees (Serafe in CH, ORF-Beitrag in AT) and vehicle taxes (SE fordonsskatt, AT motorbezogene Versicherungssteuer): these are billed automatically or collected with insurance, and there was no time to verify a fixed date a household acts on.
- AT Arbeitnehmerveranlagung: this is the optional employee assessment with a 5-year window. It was not verified, so the tax template covers only the Einkommensteuererklärung deadline.
