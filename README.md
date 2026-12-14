# Nuclear Plant Explorer

Interactive 3D model of a nuclear power plant (two loop PWR, AP1000 style) and a six module small modular reactor plant, plus a sourced, data driven case for nuclear energy and SMRs.

Live site: https://drewvdh1.github.io

- **3D Plant**: full assembly first, then a Parts tab with X-ray highlighting through the walls. Click any part to pull it out with a short description and a source.
- **Large PWR / SMR toggle**
- **The Data**: interactive charts on capacity factor, downtime, lifecycle emissions, safety, land use, cost and a "replace fossil power" calculator.
- **Sources**: every statistic links to its source (EIA, NRC, IPCC, Our World in Data, Lazard, IAEA, DOE and others).

The reactor vessel and steam generator are my own SolidWorks models. The originals are in `models/original/`; `tools/remodel.py` adds the hot and cold leg nozzles and a second pump nozzle so they line up with the plant piping, and writes the versions in `models/`. Everything else is built procedurally in three.js and is not to scale.

Built with plain HTML, CSS and JavaScript plus [three.js](https://threejs.org) from a CDN. No build step.
