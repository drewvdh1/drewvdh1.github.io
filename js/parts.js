// Part descriptions shown when a part is selected.
// Kept short on purpose: what it does, why it is there, one key fact with a source.

export const PWR_PARTS = [
  {
    id: "containment", name: "Containment Building", group: "Structure",
    what: "A thick steel lined, reinforced concrete shell that surrounds the whole reactor coolant system.",
    why: "It is the last physical barrier between radioactive material and the outside world, built to hold pressure and stop leaks even during a serious accident.",
    fact: "The NRC lists containment and its cooling system as part of a PWR's core safety design.", src: "nrc_pwr"
  },
  {
    id: "vessel", name: "Reactor Pressure Vessel", group: "Primary loop",
    what: "The thick steel tank that holds the fuel core, control rods and coolant at very high pressure. The drives on top move the control rods.",
    why: "It keeps the core submerged and pressurized so the water can carry heat away without boiling.",
    fact: "Step one of the NRC's PWR process: the core inside the reactor vessel creates heat. (3D model: my own SolidWorks part.)", src: "nrc_pwr"
  },
  {
    id: "core", name: "Reactor Core & Fuel", group: "Primary loop",
    what: "Bundles of zirconium alloy rods filled with uranium oxide pellets. Uranium atoms split (fission) and release heat.",
    why: "This is where the energy comes from. Everything else in the plant exists to move this heat safely or turn it into electricity.",
    fact: "One fingertip sized fuel pellet holds about as much energy as a ton of coal.", src: "nei_fuel"
  },
  {
    id: "rods", name: "Control Rods", group: "Primary loop",
    what: "Clusters of neutron absorbing rods that slide in and out of the core. In this model each of the 15 drive tubes on the vessel head moves one cluster.",
    why: "Inserting them soaks up neutrons and slows the chain reaction. Dropping them fully stops it (a SCRAM).",
    fact: "The NRC describes the PWR reactor vessel as housing the core together with its control rods.", src: "nrc_pwr"
  },
  {
    id: "sg", name: "Steam Generators", group: "Primary loop",
    what: "Huge heat exchangers. Hot primary water enters through the inlet nozzle on the bottom head, flows through thousands of U shaped tubes, and leaves through two pump nozzles. The tubes boil the separate secondary water around them into steam.",
    why: "They keep the radioactive primary water completely separate from the steam that goes to the turbine.",
    fact: "The AP1000 reactor coolant system uses two steam generators. (3D model: my own SolidWorks part.)", src: "nrc_ap1000"
  },
  {
    id: "pressurizer", name: "Pressurizer", group: "Primary loop",
    what: "A tall tank with electric heaters and water sprays, connected to one hot leg.",
    why: "It holds primary system pressure high so water above 500 °F stays liquid instead of flashing to steam.",
    fact: "One pressurizer serves the entire reactor coolant system.", src: "nrc_pwr_intro"
  },
  {
    id: "rcp", name: "Reactor Coolant Pumps", group: "Primary loop",
    what: "Canned motor pumps bolted to the bottom of each steam generator. They push primary water back to the reactor through the cold legs.",
    why: "Forced flow carries heat out of the core fast enough to keep the fuel cool at full power.",
    fact: "The AP1000 uses four canned motor pumps, two attached to each steam generator.", src: "nrc_ap1000"
  },
  {
    id: "loop", name: "Hot & Cold Legs", group: "Primary loop",
    what: "The thick primary piping. Hot legs carry heated water to the steam generators, cold legs bring it back.",
    why: "Together with the vessel, pumps and steam generators they form the closed primary loop.",
    fact: "The NRC defines a coolant loop as a pump, a steam generator and the connecting piping.", src: "nrc_pwr_manual"
  },
  {
    id: "steamline", name: "Main Steam Lines", group: "Secondary loop",
    what: "Pipes that carry steam from the steam generators out of containment to the turbine.",
    why: "They link the nuclear side of the plant to the power conversion side.",
    fact: "Step 4 in the NRC's PWR process: the steamline directs steam to the main turbine.", src: "nrc_pwr"
  },
  {
    id: "turbine", name: "Steam Turbine", group: "Secondary loop",
    what: "High and low pressure turbine stages. Steam expands across the blades and spins the shaft.",
    why: "It turns heat energy (steam) into mechanical rotation.",
    fact: "Same basic machine a coal or gas steam plant uses, just fed by nuclear heat.", src: "nrc_pwr"
  },
  {
    id: "msr", name: "Moisture Separator Reheaters", group: "Secondary loop",
    what: "Tanks between the high and low pressure turbines that strip water droplets out of the steam and reheat it.",
    why: "Wet steam erodes turbine blades and wastes energy. Drying and reheating it protects the LP turbines and raises efficiency.",
    fact: "The NRC's PWR systems diagram shows the MSR between the HP and LP turbines.", src: "nrc_pwr_diagram"
  },
  {
    id: "generator", name: "Electric Generator", group: "Secondary loop",
    what: "A spinning magnetic rotor inside copper windings, on the same shaft as the turbine.",
    why: "It converts the shaft's rotation into grid electricity.",
    fact: "The NRC lists the turbine generator as the part that actually produces electricity.", src: "nrc_pwr"
  },
  {
    id: "condenser", name: "Condenser", group: "Secondary loop",
    what: "A large heat exchanger under the turbine that cools used steam back into water.",
    why: "Condensing the steam creates a vacuum that pulls more energy out of the turbine, and lets the water be reused.",
    fact: "Unused steam is exhausted to the condenser and condensed into water.", src: "nrc_pwr"
  },
  {
    id: "feedpump", name: "Condensate & Feedwater Pumps", group: "Secondary loop",
    what: "Condensate pumps pull water out of the condenser; main feedwater pumps push it at high pressure through a shared header to each steam generator.",
    why: "They close the secondary loop so the same water is boiled again and again.",
    fact: "Water is pumped out of the condenser by a series of pumps, reheated, and pumped back to the steam generator.", src: "nrc_pwr"
  },
  {
    id: "fwheaters", name: "Feedwater Heaters", group: "Secondary loop",
    what: "Heat exchangers that warm the feedwater using steam bled from the turbines, in low pressure and high pressure stages.",
    why: "Preheating the water means less heat is needed in the steam generators, which raises plant efficiency.",
    fact: "The NRC describes condensate being reheated before it returns to the steam generator.", src: "nrc_pwr"
  },
  {
    id: "sufw", name: "Startup Feedwater & Storage Tank", group: "Emergency cooling",
    what: "Motor driven pumps that feed the steam generators from a condensate storage tank during startup, shutdown, or if main feedwater is lost.",
    why: "Most PWRs have a safety grade version of this called auxiliary (emergency) feedwater, usually with motor and turbine driven pumps. The AP1000 keeps this as an active backup and relies on passive cooling for safety.",
    fact: "If main feedwater is lost, feedwater flow is maintained by the startup feedwater system.", src: "nrc_sufw"
  },
  {
    id: "prhr", name: "Passive Residual Heat Removal", group: "Emergency cooling",
    what: "A C shaped tube bundle sitting in a big water tank inside containment. Hot reactor water flows in from a hot leg, cools in the tank, and sinks back to a steam generator by natural circulation.",
    why: "It is the AP1000's replacement for emergency feedwater: it removes decay heat with no pumps and no AC power.",
    fact: "The NRC treats this heat exchanger as the AP1000 equivalent of a standard PWR's auxiliary feedwater system. Both remove decay heat.", src: "nrc_prhr_afw"
  },
  {
    id: "tower", name: "Cooling Tower & Circulating Water", group: "Site",
    what: "Warm water from the condenser is sprayed inside the tower, cools by evaporation, collects in the basin, and is pumped back to the condenser. The plume is water vapor, not smoke.",
    why: "Every thermal plant must reject waste heat. The tower does it without dumping hot water into a river.",
    fact: "Shown in NRC's PWR system diagrams as part of the circulating water system.", src: "nrc_pwr_manual"
  },
  {
    id: "fuelpool", name: "Spent Fuel Pool", group: "Site",
    what: "A deep, steel lined pool of water where used fuel cools after leaving the core.",
    why: "Water shields radiation and removes leftover decay heat for years before fuel moves to dry casks.",
    fact: "The U.S. still has no permanent repository; DOE is pursuing consent based interim storage.", src: "doe_waste"
  }
];

export const SMR_PARTS = [
  {
    id: "smr_building", name: "Reactor Building", group: "Structure",
    what: "A seismically robust, partly below grade building that houses every power module and the shared pool.",
    why: "One compact building replaces the separate containment, auxiliary and fuel buildings of a large plant.",
    fact: "NuScale's US460 places six modules in one plant for about 462 MWe total.", src: "nrc_us460"
  },
  {
    id: "smr_pool", name: "Reactor Pool (Passive Heat Sink)", group: "Structure",
    what: "A huge pool of water that every module sits in.",
    why: "If power is lost, the modules can dump decay heat straight into the pool with no pumps, no extra water and no operator action.",
    fact: "DOE: the design passively cools using convection and gravity.", src: "doe_nuscale"
  },
  {
    id: "smr_module", name: "Power Modules", group: "Module",
    what: "Each module is a complete reactor: core, steam generator and pressurizer inside one vessel, wrapped in its own steel containment.",
    why: "Factory built modules can be shipped, installed and added over time instead of building one huge reactor entirely in place.",
    fact: "IAEA: SMRs are up to 300 MW(e) per unit and can be factory assembled and transported.", src: "iaea_smr"
  },
  {
    id: "smr_cnv", name: "Containment Vessel", group: "Module",
    what: "A steel pressure vessel that wraps around each reactor vessel.",
    why: "Each module gets its own containment, so a problem in one stays in one.",
    fact: "Part of the NRC approved US460 standard design.", src: "nrc_nuscale"
  },
  {
    id: "smr_rpv", name: "Reactor Pressure Vessel", group: "Module",
    what: "The inner vessel holding the core and the entire primary loop.",
    why: "Putting everything in one vessel removes the large external pipes where a big leak could happen in a traditional plant.",
    fact: "Called an 'integral' PWR because the loop is integrated into one vessel.", src: "iaea_smr"
  },
  {
    id: "smr_core", name: "Reactor Core", group: "Module",
    what: "A shortened version of standard PWR fuel at the bottom of each vessel.",
    why: "Smaller core, lower power and lower decay heat make it easier to cool passively.",
    fact: "77 MWe per module in the NRC approved US460 design.", src: "nrc_us460"
  },
  {
    id: "smr_riser", name: "Riser (Natural Circulation)", group: "Module",
    what: "A central chimney above the core. Hot water rises up it, cools at the steam generator and sinks back down the outside.",
    why: "No reactor coolant pumps are needed. Buoyancy alone moves the water.",
    fact: "The design relies on natural processes such as convection and gravity.", src: "nrc_nuscale"
  },
  {
    id: "smr_sg", name: "Helical Steam Generator", group: "Module",
    what: "Coiled tubes wrapped around the riser. Feedwater inside the tubes boils into steam.",
    why: "Fits a large heat transfer area into a slim vessel, inside the reactor itself.",
    fact: "Same job as the separate steam generators in the large plant.", src: "nrc_pwr"
  },
  {
    id: "smr_pzr", name: "Integral Pressurizer", group: "Module",
    what: "The top section of the reactor vessel, with heaters, acting as the pressurizer.",
    why: "Keeps the primary water from boiling without a separate tank or connecting pipe.",
    fact: "Same pressure control role as a large PWR pressurizer.", src: "nrc_pwr_intro"
  },
  {
    id: "smr_crdm", name: "Control Rod Drives", group: "Module",
    what: "Drive mechanisms on top of each module that move its control rods.",
    why: "Each module controls its own power and can shut down independently.",
    fact: "Control rods work the same way as in any PWR.", src: "nrc_pwr"
  },
  {
    id: "smr_tg", name: "Turbine Generators", group: "Power conversion",
    what: "Smaller turbine generator sets, one per module.",
    why: "A module can be refueled or maintained while the others keep producing power.",
    fact: "Six modules at 77 MWe each.", src: "nrc_us460"
  },
  {
    id: "smr_condenser", name: "Condensers", group: "Power conversion",
    what: "Cool exhaust steam back into water under each turbine.",
    why: "Close the secondary loop and return water to the helical steam generators.",
    fact: "Same role as in the large plant.", src: "nrc_pwr"
  },
  {
    id: "smr_tower", name: "Cooling Tower", group: "Site",
    what: "A mechanical draft cooling tower for the condenser water.",
    why: "Smaller plant, smaller heat load, smaller tower.",
    fact: "Waste heat rejection is required by every thermal plant.", src: "nrc_pwr_manual"
  }
];
