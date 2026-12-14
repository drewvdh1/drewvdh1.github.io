// Failure analysis for each part. Severity is my educational 1 to 5 rating of the worst
// realistic outcome assuming the plant's backup systems work as designed.
export const SEVERITY = [
  null,
  { label: "Minor", desc: "Lost output only" },
  { label: "Moderate", desc: "Shutdown and costly repair" },
  { label: "Serious", desc: "Safety systems have to respond" },
  { label: "Severe", desc: "Core damage possible if backups also fail" },
  { label: "Critical", desc: "Radioactive release possible" }
];

export const FAILURES = {
  // ---------- Large PWR ----------
  containment: {
    sev: 5,
    happens: "A crack, open hatch or overpressure lets air and steam escape the building.",
    worst: "Containment only matters if fuel is already damaged. If it fails then, radioactive material reaches the environment.",
    guard: "Steel lined concrete walls, leak rate testing, and pressure and hydrogen control systems.",
    event: "At Three Mile Island about half the core melted, but containment held and offsite releases were very small.", src: "nrc_tmi"
  },
  vessel: {
    sev: 5,
    happens: "Corrosion, cracking or embrittlement weakens the steel holding the core under pressure.",
    worst: "A break would dump coolant from around the core. Cold water hitting a hot, pressurized vessel (thermal shock) is a key design concern.",
    guard: "Material surveillance samples, inspections every outage, and NRC fracture toughness rules.",
    event: "In 2002 Davis-Besse workers found a football sized hole corroded into the reactor head by leaking boric acid.", src: "nrc_davisbesse"
  },
  core: {
    sev: 5,
    happens: "Fuel cladding cracks, or the fuel loses cooling and overheats.",
    worst: "Without water the fuel can melt (a meltdown), releasing fission products into the vessel.",
    guard: "Multiple barriers (pellet, cladding, vessel, containment) and emergency core cooling systems.",
    event: "About half of the TMI-2 core melted in 1979 after it was uncovered.", src: "nrc_tmi"
  },
  rods: {
    sev: 4,
    happens: "Rods get stuck and won't insert, or a broken drive nozzle lets a rod shoot out.",
    worst: "The chain reaction is harder to shut down, or a sudden power spike damages fuel.",
    guard: "Rods drop by gravity when power is cut, and borated water injection is a second way to stop the reaction.",
    event: "The NRC notes a broken head nozzle could eject a control rod.", src: "nrc_rpv_issues"
  },
  sg: {
    sev: 3,
    happens: "A tube cracks or ruptures, letting radioactive primary water leak into the clean steam side.",
    worst: "Contaminated steam can escape through steam relief valves to the atmosphere.",
    guard: "Regular eddy current tube inspections, plugging damaged tubes, and trained operator procedures.",
    event: "In the 1982 Ginna tube rupture, water was discharged through steam relief valves to the air.", src: "nrc_sgtr_ginna"
  },
  pressurizer: {
    sev: 4,
    happens: "A relief valve sticks open, or heaters and sprays stop controlling pressure.",
    worst: "Coolant drains out as steam. If operators misread it, the core can be uncovered.",
    guard: "After TMI, plants got better valve position and water level instruments, plus major changes to operator training.",
    event: "This is exactly how Three Mile Island started: the relief valve on top of the pressurizer stuck open.", src: "nrc_tmi"
  },
  rcp: {
    sev: 3,
    happens: "A pump trips, seizes or leaks through its seals.",
    worst: "Forced flow through the core drops, so the reactor automatically shuts down.",
    guard: "Redundant pumps, automatic reactor trip, and natural circulation that can still move heat.",
    event: "At TMI the pumps were turned off because low pressure made them vibrate.", src: "nrc_tmi"
  },
  loop: {
    sev: 4,
    happens: "A large primary pipe cracks or breaks.",
    worst: "A loss of coolant accident (LOCA): water leaves the core faster than normal systems can replace it.",
    guard: "Emergency core cooling, leak detection in containment, and pipe inspections.",
    event: "The NRC describes TMI as a loss of coolant accident that operators didn't recognize at first.", src: "nrc_tmi"
  },
  steamline: {
    sev: 3,
    happens: "A steam pipe ruptures outside the reactor.",
    worst: "A sudden cooldown of the primary loop and a hot, high pressure steam release in the building.",
    guard: "Fast closing isolation valves and automatic reactor trip.",
    event: "The steam is non radioactive in normal operation, which is why the two loops are kept separate.", src: "nrc_sgtubes"
  },
  turbine: {
    sev: 2,
    happens: "Blade damage, vibration or a control fault trips the turbine.",
    worst: "The reactor automatically shuts down and the plant stops making power until repairs.",
    guard: "Overspeed protection, vibration monitoring and steam bypass to the condenser.",
    event: "At TMI the turbine generator tripped first, then the reactor shut down automatically.", src: "nrc_tmi"
  },
  msr: {
    sev: 2,
    happens: "Drains back up or reheater tubes leak, so wetter, cooler steam reaches the LP turbines.",
    worst: "Blade erosion and lower efficiency; operators reduce power or trip the turbine.",
    guard: "Level controls on the drains and turbine vibration monitoring.",
    event: "The MSR sits between the HP and LP turbines in the NRC's PWR diagram.", src: "nrc_pwr_diagram"
  },
  generator: {
    sev: 1,
    happens: "A winding, exciter or cooling fault stops the generator.",
    worst: "The turbine and reactor trip. Costly, but not a nuclear safety event.",
    guard: "Electrical protection relays and backup power for plant safety systems.",
    event: "The NRC lists the turbine generator as the part that produces electricity, separate from safety systems.", src: "nrc_pwr"
  },
  condenser: {
    sev: 2,
    happens: "A tube leak or air in-leakage ruins the vacuum.",
    worst: "The turbine trips on low vacuum and the reactor shuts down.",
    guard: "Vacuum pumps, water chemistry monitoring and backup heat removal paths.",
    event: "Unused steam is exhausted to the condenser and condensed, so the cycle stops without it.", src: "nrc_pwr"
  },
  feedpump: {
    sev: 3,
    happens: "Main feedwater pumps trip, so steam generators stop getting water.",
    worst: "Steam generators boil dry and can't remove heat from the reactor.",
    guard: "Startup feedwater pumps can take over, and the passive residual heat removal system cools the core with no pumps at all.",
    event: "Three Mile Island began with a failure that stopped the main feedwater pumps.", src: "nrc_tmi"
  },
  fwheaters: {
    sev: 2,
    happens: "A heater tube leaks or a heater is taken out of service.",
    worst: "Colder feedwater reaches the steam generators, so efficiency drops and power may be reduced.",
    guard: "Heaters can be bypassed and isolated one at a time.",
    event: "Condensate is reheated before returning to the steam generator.", src: "nrc_pwr"
  },
  sufw: {
    sev: 3,
    happens: "The startup feedwater pumps fail or the storage tank runs dry.",
    worst: "The active backup for feeding the steam generators is gone, so passive cooling has to carry the load.",
    guard: "Two pumps, plus the passive residual heat removal system behind them.",
    event: "In most PWRs this job belongs to auxiliary feedwater trains, typically motor driven pumps in one division and a turbine driven pump in the other.", src: "inl_afw"
  },
  prhr: {
    sev: 4,
    happens: "Its valves fail to open, or the tank's water heats up and boils off over a long event.",
    worst: "If startup feedwater is also lost, decay heat has nowhere to go and the core can overheat.",
    guard: "Valves that open on loss of power, and a tank sized for about 72 hours of cooling after shutdown.",
    event: "A design requirement for passive decay heat removal is enough water for 72 hours of operation after SCRAM.", src: "nrc_prhr_72h"
  },
  tower: {
    sev: 1,
    happens: "Fans, fill or circulating pumps fail, or a heat wave limits cooling.",
    worst: "Condenser water runs warm, so the plant has to reduce power.",
    guard: "Multiple cooling cells and pumps. Safety systems use separate heat sinks.",
    event: "Waste heat rejection is required by every thermal plant.", src: "nrc_pwr_manual"
  },
  fuelpool: {
    sev: 4,
    happens: "Pool cooling stops or water leaks out.",
    worst: "Water heats up and boils off. If fuel is uncovered it can overheat and release radioactivity.",
    guard: "Thick concrete pools, level instruments and portable makeup water added after Fukushima.",
    event: "Spent fuel pool cooling was one of the NRC's Fukushima lessons learned actions.", src: "nrc_fukushima_actions"
  },

  // ---------- SMR ----------
  smr_building: {
    sev: 3,
    happens: "Earthquake or flood damage to the building that holds the modules and pool.",
    worst: "The pool and modules lose their protected environment.",
    guard: "A partly below grade, seismically robust structure.",
    event: "Fukushima showed why flooding and loss of power must be planned for.", src: "nrc_fukushima"
  },
  smr_pool: {
    sev: 3,
    happens: "Pool water leaks or slowly boils down after a long loss of power.",
    worst: "Modules lose their passive heat sink, but only after a long time.",
    guard: "A huge volume of water and simple makeup connections.",
    event: "The design cools passively with no added water, power or operator action.", src: "doe_nuscale"
  },
  smr_module: {
    sev: 2,
    happens: "One module has to shut down.",
    worst: "That module stops producing power. The other modules keep running.",
    guard: "Each module has its own containment, controls and turbine.",
    event: "US460: six independent 77 MWe modules.", src: "nrc_us460"
  },
  smr_cnv: {
    sev: 4,
    happens: "The steel containment vessel around a reactor leaks.",
    worst: "It can't do its job as a barrier if the reactor vessel also leaks.",
    guard: "Each module's containment sits in the pool, which keeps it cool.",
    event: "Part of the NRC approved US460 standard design.", src: "nrc_nuscale"
  },
  smr_rpv: {
    sev: 4,
    happens: "A leak or crack in the reactor vessel.",
    worst: "Coolant leaks into the containment vessel around it.",
    guard: "No large external pipes, so there are fewer places for a big break.",
    event: "Vessel embrittlement and cracking are watched closely at every PWR.", src: "nrc_rpv_issues"
  },
  smr_core: {
    sev: 4,
    happens: "Fuel loses cooling and heats up.",
    worst: "Fuel damage. A small core makes less decay heat, so this is harder to reach than in a large plant.",
    guard: "Passive cooling by convection and gravity.",
    event: "DOE: cools without additional water, power or operator action.", src: "doe_nuscale"
  },
  smr_riser: {
    sev: 3,
    happens: "Flow up the riser is blocked or weakened.",
    worst: "Natural circulation slows, so the module has to shut down.",
    guard: "Simple geometry with no moving parts to fail.",
    event: "The design relies on convection and gravity.", src: "nrc_nuscale"
  },
  smr_sg: {
    sev: 3,
    happens: "A coiled tube leaks.",
    worst: "Primary water leaks into the steam going to that module's turbine.",
    guard: "Tube inspections and isolation of the affected module.",
    event: "Steam generator tubes are one of a PWR's barriers between radioactivity and the public.", src: "nrc_sgtubes"
  },
  smr_pzr: {
    sev: 3,
    happens: "Heaters fail or pressure drifts.",
    worst: "Pressure control is lost and the module trips.",
    guard: "Automatic shutdown on abnormal pressure.",
    event: "Pressurizer problems started the TMI accident in a large plant.", src: "nrc_tmi"
  },
  smr_crdm: {
    sev: 3,
    happens: "Drive mechanisms stop moving the rods.",
    worst: "The module can't adjust power and is shut down.",
    guard: "Rods drop by gravity when power is removed.",
    event: "Control rods work the same way as in any PWR.", src: "nrc_pwr"
  },
  smr_tg: {
    sev: 1,
    happens: "One turbine generator trips.",
    worst: "Only that module's output is lost.",
    guard: "One turbine per module, so failures don't cascade.",
    event: "Six modules at 77 MWe each.", src: "nrc_us460"
  },
  smr_condenser: {
    sev: 1,
    happens: "A condenser loses vacuum.",
    worst: "That module's turbine trips.",
    guard: "Independent condensers per module.",
    event: "Same role as in the large plant.", src: "nrc_pwr"
  },
  smr_tower: {
    sev: 1,
    happens: "Fans stop or the tower can't keep up.",
    worst: "Plant output is reduced.",
    guard: "Multiple fan cells.",
    event: "Waste heat rejection is required by every thermal plant.", src: "nrc_pwr_manual"
  }
};

// Troubleshooting game scenarios. "answer" is a part id.
export const SCENARIOS = {
  pwr: [
    { answer: "feedpump", prompt: "Steam generator water levels are dropping fast, and main feedwater flow reads zero.", why: "The feedwater pumps refill the steam generators. Losing them is how Three Mile Island started.", src: "nrc_tmi" },
    { answer: "pressurizer", prompt: "After a pressure spike, primary pressure keeps falling. The relief valve light says closed, but a drain tank is filling with steam.", why: "A relief valve on top of the pressurizer stuck open at TMI while the indicator said it was closed.", src: "nrc_tmi" },
    { answer: "sg", prompt: "Radiation monitors on the steam side are alarming, and primary coolant inventory is slowly dropping.", why: "A leaking steam generator tube lets radioactive primary water into the steam side.", src: "nrc_sgtubes" },
    { answer: "condenser", prompt: "Turbine exhaust pressure is rising and the turbine just tripped on low vacuum.", why: "The condenser creates the vacuum at the turbine exhaust. Air or water leaks destroy it.", src: "nrc_pwr" },
    { answer: "rods", prompt: "The operator hit SCRAM, but reactor power isn't dropping as fast as it should.", why: "Control rods absorb neutrons to stop the chain reaction. If they don't fully insert, power stays up.", src: "nrc_pwr" },
    { answer: "rcp", prompt: "Flow through the core dropped by a quarter, and one loop shows high vibration on a big motor.", why: "Reactor coolant pumps drive flow through the core. TMI's pumps vibrated badly at low pressure.", src: "nrc_tmi" },
    { answer: "vessel", prompt: "During a refueling inspection, workers find boric acid crystals and corrosion around the nozzles on top of the reactor head.", why: "That's the Davis-Besse story: leaking boric acid ate a hole in the reactor vessel head.", src: "nrc_davisbesse" },
    { answer: "tower", prompt: "It's a heat wave. Cooling water returning to the condenser is too warm, and the plant has to cut power.", why: "The cooling tower rejects the condenser's waste heat to the air.", src: "nrc_pwr_manual" },
    { answer: "generator", prompt: "The turbine is spinning at full speed, but no electricity reaches the grid and the exciter shows a fault.", why: "The generator turns shaft rotation into electricity. No generator, no power.", src: "nrc_pwr" },
    { answer: "fuelpool", prompt: "Used fuel stored on site is warming up, and its water level is slowly dropping after a cooling pump failed.", why: "Spent fuel sits in a pool that needs cooling. It became a major NRC focus after Fukushima.", src: "nrc_fukushima_actions" },
    { answer: "steamline", prompt: "Workers report a loud steam leak in the pipe run between containment and the turbine building.", why: "The main steam lines carry steam from the steam generators to the turbine.", src: "nrc_pwr" },
    { answer: "fwheaters", prompt: "Feedwater reaching the steam generators is much colder than normal, and plant efficiency just dropped.", why: "Feedwater heaters preheat the water using turbine steam before it goes back to the steam generators.", src: "nrc_pwr" },
    { answer: "msr", prompt: "Inspectors find water droplet erosion on the low pressure turbine blades. The steam entering them is too wet.", why: "Moisture separator reheaters dry and reheat steam between the HP and LP turbines.", src: "nrc_pwr_diagram" },
    { answer: "sufw", prompt: "Main feedwater just tripped. We need an active pump to keep water going to the steam generators while we shut down.", why: "The startup feedwater pumps draw from the condensate storage tank and feed the steam generators when main feedwater is lost.", src: "nrc_sufw" },
    { answer: "prhr", prompt: "All AC power is lost. Water in the big tank inside containment is warming up as it pulls decay heat from the reactor.", why: "The passive residual heat removal heat exchanger dumps decay heat into that tank by natural circulation, no power needed.", src: "nrc_ap1000_passive" },
    { answer: "loop", prompt: "Containment humidity and sump level are rising fast. Water is spraying from a large primary pipe near the vessel.", why: "A break in the hot or cold leg is a loss of coolant accident.", src: "nrc_pwr_manual" }
  ],
  smr: [
    { answer: "smr_pool", prompt: "Water level in the big shared pool is dropping. Every module still runs fine, for now.", why: "The pool is every module's passive heat sink.", src: "doe_nuscale" },
    { answer: "smr_sg", prompt: "Radioactivity is detected in the steam going to turbine 3.", why: "Steam generator tube leaks let primary water into the steam side.", src: "nrc_sgtubes" },
    { answer: "smr_riser", prompt: "In module 2, hot water isn't moving up through the center of the vessel fast enough, so circulation is weak.", why: "The riser is the chimney that drives natural circulation.", src: "nrc_nuscale" },
    { answer: "smr_tg", prompt: "Module 5's reactor is perfectly healthy, but its electrical output is zero.", why: "Each module has its own turbine generator.", src: "nrc_us460" },
    { answer: "smr_crdm", prompt: "Module 1 can't move its control rods during a planned power change.", why: "The control rod drives sit on top of each module.", src: "nrc_pwr" },
    { answer: "smr_pzr", prompt: "Primary pressure in module 4 keeps drifting low and the heaters aren't responding.", why: "The top of the reactor vessel acts as an integral pressurizer.", src: "nrc_pwr_intro" },
    { answer: "smr_cnv", prompt: "Inspectors find a leak in the outer steel shell that wraps module 6's reactor vessel.", why: "Each module has its own steel containment vessel around the reactor.", src: "nrc_nuscale" },
    { answer: "smr_tower", prompt: "The cooling tower fans stopped and condenser water is getting warm.", why: "The cooling tower rejects waste heat for the whole plant.", src: "nrc_pwr_manual" }
  ]
};
