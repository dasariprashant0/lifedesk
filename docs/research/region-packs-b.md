# Region packs, group b (GB, IE, FR, DE, ES, IT, PT, NL, BE)

Sources read on 2026-12-07. Where a deadline is set each year, the template asks for the date (required `date` field) and gives the usual date in `summary`. Where the inspection interval depends on the car's age, the template uses an `expiry` schedule from a user-entered due date. `renewEveryMonths` is set to the shorter interval, so a reminder is never late.

## United Kingdom (GB)

| Template                 | Rule used                                                                                                                                                                                 | Source                                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `tax.gb_self_assessment` | Online return and payment by 11:59pm on 31 January; paper by 31 October. Fixed yearly on 31 Jan.                                                                                          | https://www.gov.uk/self-assessment-tax-returns/deadlines                                                                                   |
| `vehicle.gb_mot`         | First MOT by the 3rd anniversary of registration, then by the anniversary of the last MOT; lasts a year; can test up to a month (minus a day) early and keep the date. Expiry, 12 months. | https://www.gov.uk/getting-an-mot                                                                                                          |
| `bills.gb_tv_licence`    | Licence lasts up to a year and always ends on the same date each year; renew from the 1st of the expiry month. Expiry, 12 months.                                                         | https://www.tvlicensing.co.uk/faqs/FAQ98, https://www.tvlicensing.co.uk/faqs/FAQ114 (TV Licensing acts for the BBC as licensing authority) |
| `vehicle.gb_vehicle_tax` | Pay yearly, or monthly/6-monthly by Direct Debit with a 5% surcharge; Direct Debit renews automatically. Expiry from user date, no fixed interval.                                        | https://www.gov.uk/vehicle-tax-direct-debit, https://www.gov.uk/vehicle-tax-direct-debit/renewing, https://www.gov.uk/vehicle-tax          |

## Ireland (IE)

| Template                   | Rule used                                                                                                                                                                                     | Source                                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `vehicle.ie_nct`           | Cars 4 to 9 years old tested every two years; 10 to 29 years old every year. Expiry, 12 months.                                                                                               | https://www.gov.ie/en/department-of-transport/services/apply-for-a-national-car-test-nct/                     |
| `vehicle.ie_motor_tax`     | Tax disc issued for 3, 6 or 12 months; reminder about a month before. Expiry from user date, no fixed interval.                                                                               | https://www.citizensinformation.ie/en/travel-and-recreation/motoring/motor-tax-and-insurance/motor-tax-rates/ |
| `tax.ie_income_tax_return` | Self-assessment return for the previous year due 31 October (ROS pay-and-file extension, e.g. 18 Nov 2026, varies each year, so it is only mentioned in the summary). Fixed yearly on 31 Oct. | https://www.revenue.ie/en/self-assessment-and-self-employment/guide-to-self-assessment/pay-file-system.aspx   |
| `bills.ie_tv_licence`      | Licence valid 1 year; renewals last 12 months and start when the old one expires even if paid late. Expiry, 12 months.                                                                        | https://www.citizensinformation.ie/en/consumer/phone-internet-tv-and-postal-services/tv-licences/             |

## France (FR)

| Template                        | Rule used                                                                                                                                                       | Source                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `vehicle.fr_controle_technique` | First inspection in the 6 months before the 4th anniversary of first registration, then every 2 years; re-test within 2 months after a fail. Expiry, 24 months. | https://www.service-public.gouv.fr/particuliers/vosdroits/F2878   |
| `tax.fr_declaration_revenus`    | 2026: opens 9 April; paper 19 May; online 21 May / 28 May / 4 June by département group. Set yearly, so user-entered date.                                      | https://www.service-public.gouv.fr/particuliers/actualites/A15597 |

## Germany (DE)

| Template                       | Rule used                                                                                                                                                                                                     | Source                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `vehicle.de_hauptuntersuchung` | StVZO Anlage VIII 2.1.2.1: passenger cars, first HU at 36 months, then 24 months. Expiry, 24 months.                                                                                                          | https://www.gesetze-im-internet.de/stvzo_2012/anlage_viii.html                |
| `tax.de_steuererklaerung`      | § 149(2) AO: due seven months after the end of the calendar year (31 July); later with an adviser (§ 149(3)). Deadlines have been extended by law in recent years, so user-entered date.                      | https://www.gesetze-im-internet.de/ao_1977/__149.html                         |
| `bills.de_rundfunkbeitrag`     | Statutory payment in the middle of each three-month period, or in advance quarterly, half-yearly or yearly; per home. Repeat from user date, interval chosen by user (3/6/12 months). Amount is a user field. | https://www.rundfunkbeitrag.de/buergerinnen-und-buerger/informationen/zahlung |

## Spain (ES)

| Template         | Rule used                                                                                               | Source                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vehicle.es_itv` | First ITV 4 years after registration, every 2 years up to 10 years, then every year. Expiry, 12 months. | https://revista.dgt.es/es/motor/noticias/2019/04ABRIL/0411-DudasITV.shtml (DGT's official magazine)                                                                        |
| `tax.es_renta`   | Renta 2025 campaign: 8 April to 30 June 2026. Set yearly, so user-entered date.                         | https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/fechas-campana-renta-patrimonio.html |

## Italy (IT)

| Template                | Rule used                                                                                                                                              | Source                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `vehicle.it_revisione`  | First revisione 4 years after first registration (by the month on the carta di circolazione), then every 2 years in the same month. Expiry, 24 months. | https://www.mit.gov.it/revisione-periodica-veicoli                                                                                            |
| `vehicle.it_bollo_auto` | Lombardy: 12-month tax period; later years due by the last day of the registration month. Regional tax, so user-entered date, yearly.                  | https://www.regione.lombardia.it/bollo-auto-e-tributi-regionali/tassa-automobilistica-bollo-auto/red-bollo-auto-tutto-qullo-che-c-e-da-sapere |

## Portugal (PT)

| Template              | Rule used                                                                                                 | Source                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `vehicle.pt_inspecao` | Light passenger cars: first inspection at 4 years, every 2 years until 8, then yearly. Expiry, 12 months. | https://www.gov.pt/servicos/levar-o-carro-a-inspecao                     |
| `vehicle.pt_iuc`      | IUC paid once a year during the vehicle's registration month. User-entered date, yearly.                  | https://www.gov.pt/servicos/pagar-o-imposto-unico-de-circulacao-iuc-     |
| `tax.pt_irs`          | IRS return filed between 1 April and 30 June of the year after the income. Fixed yearly on 30 June.       | https://www.gov.pt/servicos/simular-e-entregar-a-declaracao-anual-do-irs |

## Netherlands (NL)

| Template                             | Rule used                                                                                                                                                          | Source                                                                                                                                                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vehicle.nl_apk`                     | Petrol/electric: first at 4 years, then twice every 2 years, yearly from 8. Diesel/gas: first at 3 years, then yearly. Can test 2 months early. Expiry, 12 months. | https://www.rdw.nl/particulier/voertuigen/auto/apk/wanneer-en-hoe-vaak-apk-keuren                                                                                                                                                                               |
| `tax.nl_aangifte_inkomstenbelasting` | Return due 1 May (unless the aangiftebrief gives another date); extension requested before then gives 4 more months (to 1 Sept). Fixed yearly on 1 May.            | https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/kan-ik-nog-uitstel-aanvragen-belastingaangifte, https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/ik-moet-aangifte-doen-maar-ik-wil-graag-uitstel-kan-dat |

## Belgium (BE)

| Template                        | Rule used                                                                                                                                                                                                         | Source                                                                                                                                                                  |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vehicle.be_controle_technique` | Flanders: first inspection before the 4th anniversary of registration, then annually. Wallonia: 2-year interval for cars up to 8 years / 110,000 km with only minor defects (from 1 Jan 2025). Expiry, 12 months. | https://www.vlaanderen.be/en/mobility/vehicle-inspection, https://wallonie.be/fr/actualites/controle-technique-allongement-du-delai-pour-les-vehicules-de-maximum-8-ans |
| `tax.be_tax_return`             | 2026: online (MyMinfin) 15 July; specific income 16 October. Paper 30 June (FSMA's Wikifin). Set yearly, so user-entered date.                                                                                    | https://news.belgium.be/fr/node/44658/pdf, https://www.wikifin.be/fr/impots-emploi-et-revenus/declaration-dimpots/la-declaration-fiscale/quelle-est-la-date-cle-pour    |

## Left out

- **IT 730 tax return (usually 30 Sept):** every agenziaentrate.gov.it page returned an error, so I could not check it.
- **ES DNI renewal:** I could not get the age-based validity periods from an official page (the interior.gob.es page failed and the dnielectronico.es page did not list them).
- **BE Brussels inspection rules:** not checked separately. The template uses the annual interval and says so.
- **FR taxe foncière, ES IBI, IT IMU:** already covered by the generic `bills.property_tax`.
- **FR TV licence (redevance):** abolished in 2022.
- **DE Kfz-Steuer, NL motorrijtuigenbelasting:** paid by automatic debit, so no household deadline.
