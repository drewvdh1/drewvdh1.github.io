// All numbers on the site live here, each tied to a source id from SOURCES.
// Retrieved / checked December 2026.

export const SOURCES = {
  eia_cf_fossil: {
    org: "U.S. Energy Information Administration (EIA)",
    title: "Electric Power Annual, Table 4.08.A: Capacity factors, utility scale generators primarily using fossil fuels (2020 to 2024)",
    url: "https://www.eia.gov/electricity/annual/html/epa_04_08_a.html"
  },
  eia_cf_nonfossil: {
    org: "U.S. Energy Information Administration (EIA)",
    title: "Electric Power Annual, Table 4.08.B: Capacity factors, utility scale generators not primarily using fossil fuels (2020 to 2024)",
    url: "https://eia.gov/electricity/annual/html/epa_04_08_b.html"
  },
  eia_faq_cf: {
    org: "EIA",
    title: "FAQ: What are the capacity factors of different power plants? (why nuclear runs highest)",
    url: "https://www.eia.gov/tools/faqs/faq.php?id=104&t=1"
  },
  eia_mix: {
    org: "EIA",
    title: "Electricity explained: Electricity in the United States (2025 generation mix, 4.43 trillion kWh total)",
    url: "https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php"
  },
  ember_us: {
    org: "Ember",
    title: "United States electricity profile (nuclear is the largest U.S. low carbon source)",
    url: "https://ember-energy.org/country/united-states/"
  },
  ipcc_ar5: {
    org: "IPCC",
    title: "AR5 Working Group III, Annex III: Technology specific cost and performance parameters, Table A.III.2 lifecycle emissions (2014)",
    url: "https://www.ipcc.ch/site/assets/uploads/2018/02/ipcc_wg3_ar5_annex-iii.pdf"
  },
  owid_safest: {
    org: "Our World in Data (Hannah Ritchie)",
    title: "What are the safest and cleanest sources of energy?",
    url: "https://ourworldindata.org/safest-sources-of-energy"
  },
  owid_deaths: {
    org: "Our World in Data",
    title: "Death rates per unit of electricity production (data: Markandya & Wilkinson 2007, Sovacool et al. 2016, UNSCEAR)",
    url: "https://ourworldindata.org/grapher/death-rates-from-energy-production-per-twh"
  },
  lazard_2026: {
    org: "Lazard",
    title: "Levelized Cost of Energy+ (LCOE+), Version 19.0, July 2026",
    url: "https://www.lazard.com/research-insights/levelized-cost-of-energyplus-lcoeplus/"
  },
  utilitydive_lazard: {
    org: "Utility Dive",
    title: "Renewables remain cheapest, but LCOE rising: Lazard (July 16, 2026), summary of LCOE ranges",
    url: "https://utilitydive.com/news/renewables-remain-cheapest-lcoe-rising-lazard/825443/"
  },
  eia_outage_2018: {
    org: "EIA, Today in Energy",
    title: "Refueling outages shortened from 46 days (2012) to 34 days (2018)",
    url: "https://www.eia.gov/TODAYINENERGY/detail.php?id=37252"
  },
  eia_outage_2019: {
    org: "EIA, Today in Energy",
    title: "Plants refuel every 18 to 24 months; average outage 32 days in 2019",
    url: "https://www.eia.gov/TODAYinEnergy/detail.php?id=41573"
  },
  eia_outage_2021: {
    org: "EIA, Today in Energy",
    title: "2021 average refueling outage 27% shorter than the 44 day average in 2000",
    url: "https://www.eia.gov/todayinEnergy/detail.php?id=49796"
  },
  eia_outage_2022: {
    org: "EIA, Today in Energy",
    title: "Average planned refueling outage: 30 days in 2021, 38 days in 2022",
    url: "https://www.eia.gov/todayinEnergy/detail.php?id=54239"
  },
  eia_outage_2023: {
    org: "EIA, Today in Energy",
    title: "2023 refueling outages averaged 35 days (as of Oct 3, 2023)",
    url: "https://www.eia.gov/todayinEnergy/detail.php?id=60682"
  },
  nei_land: {
    org: "Nuclear Energy Institute (industry association)",
    title: "Land Needs for Wind, Solar Dwarf Nuclear Plant's Footprint (2015)",
    url: "https://www.nei.org/news/2015/land-needs-for-wind-solar-dwarf-nuclear-plants"
  },
  nei_fuel: {
    org: "Nuclear Energy Institute (industry association)",
    title: "Nuclear Fuel: one pellet = 1 ton of coal, 149 gallons of oil, or 17,000 cubic feet of natural gas",
    url: "https://www.nei.org/fundamentals/nuclear-fuel"
  },
  nrc_slr: {
    org: "U.S. Nuclear Regulatory Commission (NRC)",
    title: "Backgrounder on Subsequent License Renewal (operation up to 80 years)",
    url: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/subsequent-license-renewal.html"
  },
  nrc_pwr: {
    org: "NRC",
    title: "Pressurized Water Reactors: how a PWR works",
    url: "https://www.nrc.gov/reactors/pwrs.html"
  },
  nrc_pwr_manual: {
    org: "NRC Technical Training Center",
    title: "Reactor Concepts Manual: Pressurized Water Reactor Systems",
    url: "https://www.nrc.gov/docs/ML1427/ML14274A090.pdf"
  },
  nrc_pwr_intro: {
    org: "NRC Technical Training Center",
    title: "Introduction to PWR Generating Systems (pressurizer keeps >500 °F coolant from boiling)",
    url: "https://www.nrc.gov/docs/ML1122/ML11223A195.pdf"
  },
  nrc_pwr_diagram: {
    org: "NRC Technical Training Center",
    title: "Reactor Concepts Manual, PWR Systems diagram (feedwater heaters, moisture separator reheater, condensate, main feed and circulating water pumps)",
    url: "https://www.nrc.gov/docs/ML2401/ML24011A028.pdf"
  },
  nrc_afw_srp: {
    org: "NRC Standard Review Plan 10.4.9",
    title: "Auxiliary Feedwater System (PWR): startup, hot standby and shutdown feed; emergency decay heat removal from the condensate storage tank",
    url: "https://www.nrc.gov/docs/ML0520/ML052070603.pdf"
  },
  inl_afw: {
    org: "Idaho National Laboratory for the NRC (NUREG/CR-5500)",
    title: "Auxiliary Feedwater System Reliability Study: system description (motor driven and turbine driven pump trains)",
    url: "https://nrcoe.inl.gov/publicdocs/SystemStudies/afw-system-description.pdf"
  },
  nrc_prhr_afw: {
    org: "NRC, AP1000 Generic Technical Specification Traveler",
    title: "The standard PWR Auxiliary Feedwater spec is equivalent to AP1000's Passive Residual Heat Removal Heat Exchanger spec; both remove decay heat",
    url: "https://www.nrc.gov/docs/ML1416/ML14163A343.pdf"
  },
  nrc_ap1000_passive: {
    org: "NRC, NUREG-1793 Chapter 22",
    title: "AP1000 relies on passive safety systems using natural forces (density differences, gravity, stored energy)",
    url: "https://www.nrc.gov/reading-rm/doc-collections/nuregs/staff/sr1793/initial/chapter22.pdf"
  },
  nrc_sufw: {
    org: "NRC (AP1000 design document excerpt)",
    title: "When main feedwater is lost, feedwater flow is maintained by the startup feedwater system",
    url: "https://www.nrc.gov/docs/ML1034/ML103480458.pdf"
  },
  nrc_prhr_72h: {
    org: "NRC request for information (AP1000 PRHR HX design requirements)",
    title: "Passive decay heat removal water pools sized for 72 hours of operation after SCRAM",
    url: "https://www.nrc.gov/docs/ML1416/ML14164A651.pdf"
  },
  nrc_ap1000: {
    org: "NRC Technical Training Center",
    title: "AP1000 Reactor Coolant System: two steam generators, four canned motor pumps",
    url: "https://www.nrc.gov/docs/ML1122/ML11221A092.pdf"
  },
  nrc_nuscale: {
    org: "NRC",
    title: "News Release 25-033: NRC Approves Standard Design for NuScale US460 Small Modular Reactor (May 29, 2025)",
    url: "https://www.nrc.gov/cdn/doc-collection-news/2025/25-033.pdf"
  },
  nrc_us460: {
    org: "NRC",
    title: "NuScale US460 Standard Design Approval review (77 MWe per module, 6 modules, 462 MWe)",
    url: "https://www.nrc.gov/reactors/new-reactors/advanced/who-were-working-with/applicant-projects/nuscale-us460.html"
  },
  doe_nuscale: {
    org: "U.S. Department of Energy, Office of Nuclear Energy",
    title: "NRC Approves NuScale Power's Uprated Small Modular Reactor Design (passive cooling; builds on 50 MWe design certified in 2023)",
    url: "https://www.energy.gov/ne/articles/nrc-approves-nuscale-powers-uprated-small-modular-reactor-design"
  },
  iaea_smr: {
    org: "International Atomic Energy Agency (IAEA)",
    title: "What are Small Modular Reactors (SMRs)?",
    url: "https://www.iaea.org/newscenter/news/what-are-small-modular-reactors-smrs"
  },
  cnsc_darlington: {
    org: "Canadian Nuclear Safety Commission",
    title: "Darlington New Nuclear Project (BWRX-300, 1 unit under construction)",
    url: "https://www.cnsc-ccsn.gc.ca/eng/reactors/new-reactor-power-plant-projects/new-reactor-power-plant-facilities/darlington-new-nuclear-project/"
  },
  pe_darlington: {
    org: "Power Engineering",
    title: "OPG says Darlington SMR won't meet 2030 start date or cost target (Q3 2026)",
    url: "https://www.power-eng.com/nuclear/smrs/darlington-smr-opg-delay-budget/"
  },
  nreca_cfpp: {
    org: "NRECA Business & Technology Advisory",
    title: "NuScale and UAMPS End SMR Project (target price $55 to $89/MWh; cost $5.3B to $9.3B)",
    url: "https://www.cooperative.com/programs-services/bts/Documents/Advisories/Advisory-NuScale-and-UAMPS-End-SMR-Project-CFPP-Dec-2023.pdf"
  },
  epa_car: {
    org: "U.S. Environmental Protection Agency",
    title: "Greenhouse Gas Emissions from a Typical Passenger Vehicle (4.6 metric tons CO2 per year)",
    url: "https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle"
  },
  wna_smr: {
    org: "World Nuclear Association",
    title: "Small Modular Reactors (traditional reactors ~1,000 MWe or more; lower capital outlay per unit)",
    url: "https://world-nuclear.org/information-library/nuclear-power-reactors/small-modular-reactors/small-modular-reactors"
  },
  doe_liftoff: {
    org: "U.S. Department of Energy, Office of Nuclear Energy",
    title: "Commercializing Advanced Nuclear Reactors Explained in Five Charts (order books of 5 to 10 deployments; ~400 coal sites suitable)",
    url: "https://www.energy.gov/node/4827811"
  },
  nrc_tmi: {
    org: "NRC",
    title: "Backgrounder on the Three Mile Island Accident (feedwater loss, stuck open pressurizer relief valve, partial meltdown)",
    url: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/3mile-isle.html"
  },
  nrc_sgtubes: {
    org: "NRC",
    title: "Backgrounder on Steam Generator Tube Issues",
    url: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/steam-gen.html"
  },
  nrc_sgtr_ginna: {
    org: "NRC staff briefing (2013)",
    title: "Steam generator tube rupture is a design basis accident; 1982 Ginna tube rupture",
    url: "https://www.nrc.gov/reading-rm/doc-collections/commission/slides/2013/20130207/nrc-staff-20130207.pdf"
  },
  nrc_davisbesse: {
    org: "NRC",
    title: "Backgrounder on Improvements Resulting From Davis-Besse Incident (2002 reactor head corrosion)",
    url: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/davis-besse-improv.html"
  },
  nrc_rpv_issues: {
    org: "NRC",
    title: "Backgrounder on Reactor Pressure Vessel Issues (embrittlement, pressurized thermal shock, head nozzle cracking)",
    url: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/prv"
  },
  nrc_fukushima: {
    org: "NRC",
    title: "Backgrounder on NRC Response to Lessons Learned from Fukushima",
    url: "https://www.nrc.gov/regulations-legislation/fact-sheets-brochures/backgrounder-on-nrc-response-to-lessons-learned-from-fukushima"
  },
  nrc_fukushima_actions: {
    org: "NRC (R. W. Borchardt, Dec 2012)",
    title: "NRC Actions Related to Fukushima Lessons Learned (incl. spent fuel pool cooling)",
    url: "https://www.mofa.go.jp/policy/energy/fukushima_2012/pdfs/ws_1_04.pdf"
  },
  doe_waste: {
    org: "U.S. Department of Energy",
    title: "Nuclear Energy topic page (consent based siting for spent fuel storage)",
    url: "https://www.energy.gov/topics/nuclear-energy"
  }
};

// Capacity factor, percent. EIA Electric Power Annual Tables 4.08.A and 4.08.B.
export const CAPACITY_FACTORS = {
  2023: [
    { name: "Nuclear", value: 93.0, nuclear: true },
    { name: "Geothermal", value: 69.4 },
    { name: "Natural gas (combined cycle)", value: 59.7 },
    { name: "Coal", value: 42.4 },
    { name: "Hydroelectric", value: 35.0 },
    { name: "Wind", value: 33.2 },
    { name: "Solar PV", value: 23.2 }
  ],
  2024: [
    { name: "Nuclear", value: 90.8, nuclear: true },
    { name: "Geothermal", value: 64.6 },
    { name: "Natural gas (combined cycle)", value: 60.5 },
    { name: "Coal", value: 42.6 },
    { name: "Hydroelectric", value: 34.6 },
    { name: "Wind", value: 34.3 },
    { name: "Solar PV", value: 23.2 }
  ]
};

// Lifecycle greenhouse gas emissions, g CO2eq per kWh, IPCC AR5 (2014) medians with min and max.
export const LIFECYCLE_CO2 = [
  { name: "Coal (pulverized)", value: 820, lo: 740, hi: 910 },
  { name: "Natural gas (combined cycle)", value: 490, lo: 410, hi: 650 },
  { name: "Biomass (dedicated)", value: 230, lo: 130, hi: 420 },
  { name: "Solar PV (utility)", value: 48, lo: 18, hi: 180 },
  { name: "Geothermal", value: 38, lo: 6, hi: 79 },
  { name: "Hydropower", value: 24, lo: 1, hi: 2200 },
  { name: "Nuclear", value: 12, lo: 3.7, hi: 110, nuclear: true },
  { name: "Wind (onshore)", value: 11, lo: 7, hi: 56 }
];

// Deaths per TWh of electricity (accidents + air pollution). Our World in Data.
export const DEATHS_PER_TWH = [
  { name: "Brown coal", value: 32.72 },
  { name: "Coal", value: 24.62 },
  { name: "Oil", value: 18.43 },
  { name: "Biomass", value: 4.63 },
  { name: "Natural gas", value: 2.82 },
  { name: "Hydropower", value: 1.3 },
  { name: "Wind", value: 0.04 },
  { name: "Nuclear", value: 0.03, nuclear: true },
  { name: "Solar", value: 0.02 }
];

// Unsubsidized new build LCOE, $/MWh, Lazard LCOE+ v19.0 (July 2026).
export const LCOE_2026 = [
  { name: "Onshore wind", lo: 37, hi: 99 },
  { name: "Solar PV (utility)", lo: 40, hi: 98 },
  { name: "Gas (combined cycle)", lo: 51, hi: 129 },
  { name: "Offshore wind", lo: 105, hi: 167 },
  { name: "Gas (peaking)", lo: 144, hi: 276 },
  { name: "Nuclear", lo: 175, hi: 255, nuclear: true }
];

// Average U.S. refueling outage length, days. EIA Today in Energy (NRC data).
export const REFUEL_OUTAGE_DAYS = [
  { year: 2000, value: 44, src: "eia_outage_2021" },
  { year: 2012, value: 46, src: "eia_outage_2018" },
  { year: 2018, value: 34, src: "eia_outage_2018" },
  { year: 2019, value: 32, src: "eia_outage_2019" },
  { year: 2021, value: 30, src: "eia_outage_2022" },
  { year: 2022, value: 38, src: "eia_outage_2022" },
  { year: 2023, value: 35, src: "eia_outage_2023" }
];

// Land to match a 1,000 MW nuclear plant's output, square miles. NEI 2015.
export const LAND_SQMI = [
  { name: "Nuclear", lo: 1, hi: 1, nuclear: true, note: "just over 1 sq mi" },
  { name: "Solar PV", lo: 45, hi: 75 },
  { name: "Wind", lo: 260, hi: 360 }
];

// U.S. 2025 utility scale generation. EIA: total 4.43 trillion kWh; gas ~41%, coal ~17%, nuclear ~18%.
export const US_2025 = {
  totalTWh: 4430,
  coalTWh: Math.round(4430 * 0.17),   // ~753
  gasTWh: Math.round(4430 * 0.41),    // ~1,816
  nuclearShare: 18
};

export const CONSTANTS = {
  hoursPerYear: 8760,
  carTonsCO2: 4.6,            // EPA
  nuclearCF: 0.908,           // EIA 2024
  smrModuleMWe: 77,           // NRC, NuScale US460
  largeReactorMWe: 1000
};
