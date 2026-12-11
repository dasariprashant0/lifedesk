import type { Template } from '@munshi/core';

import billsBroadband from './data/bills.broadband.json';
import billsCreditCard from './data/bills.credit_card.json';
import billsElectricity from './data/bills.electricity.json';
import billsEmi from './data/bills.emi.json';
import billsFreeTrial from './data/bills.free_trial.json';
import billsInsurancePremium from './data/bills.insurance_premium.json';
import billsMobilePostpaid from './data/bills.mobile_postpaid.json';
import billsOttSubscription from './data/bills.ott_subscription.json';
import billsPropertyTax from './data/bills.property_tax.json';
import billsRent from './data/bills.rent.json';
import billsSip from './data/bills.sip.json';
import billsSocietyMaintenance from './data/bills.society_maintenance.json';
import datesAlarm from './data/dates.alarm.json';
import datesAnniversary from './data/dates.anniversary.json';
import datesBirthday from './data/dates.birthday.json';
import datesCountdown from './data/dates.countdown.json';
import datesExam from './data/dates.exam.json';
import datesReminder from './data/dates.reminder.json';
import datesTravel from './data/dates.travel.json';
import documentsDrivingLicence from './data/documents.driving_licence.json';
import documentsHealthInsurance from './data/documents.health_insurance.json';
import documentsLicenceRenewal from './data/documents.licence_renewal.json';
import documentsPanAadhaar from './data/documents.pan_aadhaar.json';
import documentsPassport from './data/documents.passport.json';
import documentsVehicleRc from './data/documents.vehicle_rc.json';
import documentsVisa from './data/documents.visa.json';
import homeAcService from './data/home.ac_service.json';
import homeChimneyCleaning from './data/home.chimney_cleaning.json';
import homeGasCylinder from './data/home.gas_cylinder.json';
import homePestControl from './data/home.pest_control.json';
import homeWaterPurifier from './data/home.water_purifier.json';
import homeHelpCook from './data/home_help.cook.json';
import homeHelpDriver from './data/home_help.driver.json';
import homeHelpMaid from './data/home_help.maid.json';
import homeHelpMilk from './data/home_help.milk.json';
import homeHelpNanny from './data/home_help.nanny.json';
import homeHelpNewspaper from './data/home_help.newspaper.json';
import homeHelpWaterCan from './data/home_help.water_can.json';
import lentMoneyBorrowed from './data/lent.money_borrowed.json';
import lentMoneyLent from './data/lent.money_lent.json';
import taxAdvanceTax from './data/tax.advance_tax.json';
import taxFdMaturity from './data/tax.fd_maturity.json';
import taxInvestmentProof from './data/tax.investment_proof.json';
import taxItrDue from './data/tax.itr_due.json';

import vehicleFastag from './data/vehicle.fastag.json';
import vehicleInsurance from './data/vehicle.insurance.json';
import vehiclePuc from './data/vehicle.puc.json';
import vehicleService from './data/vehicle.service.json';
import healthMedicine from './data/health.medicine.json';
import healthRefill from './data/health.refill.json';
import healthDoctorVisit from './data/health.doctor_visit.json';
import healthVaccination from './data/health.vaccination.json';
import healthCheckup from './data/health.checkup.json';
import healthPetVaccine from './data/health.pet_vaccine.json';
import homeWarranty from './data/home.warranty.json';
import billsMembership from './data/bills.membership.json';
import billsSchoolFees from './data/bills.school_fees.json';
import datesRepeat from './data/dates.repeat.json';
import billsOther from './data/bills.other.json';
import billsRentReceived from './data/bills.rent_received.json';
import billsRecurringDeposit from './data/bills.recurring_deposit.json';
import taxGstReturn from './data/tax.gst_return.json';
import taxPpfDeposit from './data/tax.ppf_deposit.json';
import documentsLifeCertificate from './data/documents.life_certificate.json';
import datesFestival from './data/dates.festival.json';
import billsDeRundfunkbeitrag from './data/bills.de_rundfunkbeitrag.json';
import billsGbTvLicence from './data/bills.gb_tv_licence.json';
import billsIeTvLicence from './data/bills.ie_tv_licence.json';
import documentsAeEmiratesId from './data/documents.ae_emirates_id.json';
import taxAtEinkommensteuer from './data/tax.at_einkommensteuer.json';
import taxAuTaxReturn from './data/tax.au_tax_return.json';
import taxBeTaxReturn from './data/tax.be_tax_return.json';
import taxBrIrpf from './data/tax.br_irpf.json';
import taxCaIncomeTaxReturn from './data/tax.ca_income_tax_return.json';
import taxCaInstalments from './data/tax.ca_instalments.json';
import taxChSteuererklaerung from './data/tax.ch_steuererklaerung.json';
import taxDeSteuererklaerung from './data/tax.de_steuererklaerung.json';
import taxDkAarsopgoerelse from './data/tax.dk_aarsopgoerelse.json';
import taxEsRenta from './data/tax.es_renta.json';
import taxFrDeclarationRevenus from './data/tax.fr_declaration_revenus.json';
import taxGbSelfAssessment from './data/tax.gb_self_assessment.json';
import taxIeIncomeTaxReturn from './data/tax.ie_income_tax_return.json';
import taxJpKakuteiShinkoku from './data/tax.jp_kakutei_shinkoku.json';
import taxMxDeclaracionAnual from './data/tax.mx_declaracion_anual.json';
import taxNlAangifteInkomstenbelasting from './data/tax.nl_aangifte_inkomstenbelasting.json';
import taxNoSkattemelding from './data/tax.no_skattemelding.json';
import taxPlPit from './data/tax.pl_pit.json';
import taxPtIrs from './data/tax.pt_irs.json';
import taxSeDeklaration from './data/tax.se_deklaration.json';
import taxSgIncomeTax from './data/tax.sg_income_tax.json';
import taxUsFederalReturn from './data/tax.us_federal_return.json';
import taxZaIncomeTaxReturn from './data/tax.za_income_tax_return.json';
import vehicleAeRegistration from './data/vehicle.ae_registration.json';
import vehicleAtPickerl from './data/vehicle.at_pickerl.json';
import vehicleAuRego from './data/vehicle.au_rego.json';
import vehicleBeControleTechnique from './data/vehicle.be_controle_technique.json';
import vehicleBrIpva from './data/vehicle.br_ipva.json';
import vehicleBrLicenciamento from './data/vehicle.br_licenciamento.json';
import vehicleChMfk from './data/vehicle.ch_mfk.json';
import vehicleDeHauptuntersuchung from './data/vehicle.de_hauptuntersuchung.json';
import vehicleDkSyn from './data/vehicle.dk_syn.json';
import vehicleEsItv from './data/vehicle.es_itv.json';
import vehicleFrControleTechnique from './data/vehicle.fr_controle_technique.json';
import vehicleGbMot from './data/vehicle.gb_mot.json';
import vehicleGbVehicleTax from './data/vehicle.gb_vehicle_tax.json';
import vehicleIeMotorTax from './data/vehicle.ie_motor_tax.json';
import vehicleIeNct from './data/vehicle.ie_nct.json';
import vehicleItBolloAuto from './data/vehicle.it_bollo_auto.json';
import vehicleItRevisione from './data/vehicle.it_revisione.json';
import vehicleJpAutomobileTax from './data/vehicle.jp_automobile_tax.json';
import vehicleJpShaken from './data/vehicle.jp_shaken.json';
import vehicleMxVerificacion from './data/vehicle.mx_verificacion.json';
import vehicleNlApk from './data/vehicle.nl_apk.json';
import vehicleNoEuKontroll from './data/vehicle.no_eu_kontroll.json';
import vehicleNzRego from './data/vehicle.nz_rego.json';
import vehicleNzWof from './data/vehicle.nz_wof.json';
import vehiclePtInspecao from './data/vehicle.pt_inspecao.json';
import vehiclePtIuc from './data/vehicle.pt_iuc.json';
import vehicleSeBesiktning from './data/vehicle.se_besiktning.json';
import vehicleSgInspection from './data/vehicle.sg_inspection.json';
import vehicleSgRoadTax from './data/vehicle.sg_road_tax.json';
import vehicleUsRegistration from './data/vehicle.us_registration.json';
import vehicleZaLicenceDisc from './data/vehicle.za_licence_disc.json';
import packsJson from './packs.json';
import { packSchema, templateSchema, type Pack } from './schema';

export { packSchema, templateSchema, type Pack } from './schema';
export { checkTemplate } from './check';

// Parsed once at load so a malformed bundled template fails loudly in tests, not on a user's phone.
export const templates: readonly Template[] = [
  healthMedicine,
  healthRefill,
  healthDoctorVisit,
  healthVaccination,
  healthCheckup,
  healthPetVaccine,
  homeWarranty,
  billsMembership,
  billsSchoolFees,
  datesAlarm,
  datesReminder,
  datesRepeat,
  billsOther,
  billsRentReceived,
  billsRecurringDeposit,
  taxGstReturn,
  taxPpfDeposit,
  documentsLifeCertificate,
  datesFestival,
  datesBirthday,
  datesCountdown,
  datesAnniversary,
  datesExam,
  datesTravel,
  billsCreditCard,
  billsRent,
  billsEmi,
  billsSip,
  billsInsurancePremium,
  billsElectricity,
  billsBroadband,
  billsMobilePostpaid,
  billsOttSubscription,
  billsFreeTrial,
  billsPropertyTax,
  billsSocietyMaintenance,
  documentsPassport,
  documentsDrivingLicence,
  documentsVehicleRc,
  documentsVisa,
  documentsPanAadhaar,
  documentsHealthInsurance,
  documentsLicenceRenewal,
  vehiclePuc,
  vehicleInsurance,
  vehicleService,
  vehicleFastag,
  homeWaterPurifier,
  homeAcService,
  homePestControl,
  homeGasCylinder,
  homeChimneyCleaning,
  homeHelpMaid,
  homeHelpCook,
  homeHelpDriver,
  homeHelpNanny,
  homeHelpMilk,
  homeHelpNewspaper,
  homeHelpWaterCan,
  lentMoneyLent,
  lentMoneyBorrowed,
  taxAdvanceTax,
  taxItrDue,
  taxFdMaturity,
  taxInvestmentProof,
  // Country templates (ADR 0020), shown only on phones in that country.
  billsDeRundfunkbeitrag,
  billsGbTvLicence,
  billsIeTvLicence,
  documentsAeEmiratesId,
  taxAtEinkommensteuer,
  taxAuTaxReturn,
  taxBeTaxReturn,
  taxBrIrpf,
  taxCaIncomeTaxReturn,
  taxCaInstalments,
  taxChSteuererklaerung,
  taxDeSteuererklaerung,
  taxDkAarsopgoerelse,
  taxEsRenta,
  taxFrDeclarationRevenus,
  taxGbSelfAssessment,
  taxIeIncomeTaxReturn,
  taxJpKakuteiShinkoku,
  taxMxDeclaracionAnual,
  taxNlAangifteInkomstenbelasting,
  taxNoSkattemelding,
  taxPlPit,
  taxPtIrs,
  taxSeDeklaration,
  taxSgIncomeTax,
  taxUsFederalReturn,
  taxZaIncomeTaxReturn,
  vehicleAeRegistration,
  vehicleAtPickerl,
  vehicleAuRego,
  vehicleBeControleTechnique,
  vehicleBrIpva,
  vehicleBrLicenciamento,
  vehicleChMfk,
  vehicleDeHauptuntersuchung,
  vehicleDkSyn,
  vehicleEsItv,
  vehicleFrControleTechnique,
  vehicleGbMot,
  vehicleGbVehicleTax,
  vehicleIeMotorTax,
  vehicleIeNct,
  vehicleItBolloAuto,
  vehicleItRevisione,
  vehicleJpAutomobileTax,
  vehicleJpShaken,
  vehicleMxVerificacion,
  vehicleNlApk,
  vehicleNoEuKontroll,
  vehicleNzRego,
  vehicleNzWof,
  vehiclePtInspecao,
  vehiclePtIuc,
  vehicleSeBesiktning,
  vehicleSgInspection,
  vehicleSgRoadTax,
  vehicleUsRegistration,
  vehicleZaLicenceDisc,
].map((t) => templateSchema.parse(t));

export const packs: readonly Pack[] = packSchema
  .array()
  .parse(packsJson)
  .sort((a, b) => a.order - b.order);

const byId = new Map(templates.map((t) => [t.id, t]));

export const getTemplate = (id: string): Template | undefined => byId.get(id);

/** Templates offered in a country (ISO 3166 code). Region-only templates stay hidden when it's unknown. */
export const templatesFor = (region: string | undefined): Template[] =>
  templates.filter((t) => !t.regions || (region !== undefined && t.regions.includes(region)));

export const onboardingChips = (region?: string): Template[] =>
  templatesFor(region)
    .filter(
      (t) =>
        t.onboarding?.chip &&
        (!t.onboarding.regions || (region !== undefined && t.onboarding.regions.includes(region))),
    )
    .sort((a, b) => a.onboarding!.order - b.onboarding!.order);
