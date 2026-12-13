# Turnstile site keys per site

Each site embeds its assigned `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public, safe to commit). All sites POST to `https://turnstile.masterdecker.com` for verification. Secrets live only in the Worker.

| Group | Vercel project | Zone | Site key |
|---|---|---|---|
| MD-01 | `allseal-web` | allsealconcretesealing.ca | `0x4AAAAAADXeqV66AiVqKTne` |
| MD-01 | `brantford-concrete-forming` | brantfordconcreteforming.ca | `0x4AAAAAADXeqV66AiVqKTne` |
| MD-01 | `brantford-retaining-walls` | brantfordretainingwalls.ca | `0x4AAAAAADXeqV66AiVqKTne` |
| MD-02 | `bright-event-lighting` | brighteventlighting.ca | `0x4AAAAAADXeqnHhIPVYrl4Q` |
| MD-02 | `celebrate-lighting` | celebratelighting.ca | `0x4AAAAAADXeqnHhIPVYrl4Q` |
| MD-02 | `christmas-lights-london` | christmaslightslondon.ca | `0x4AAAAAADXeqnHhIPVYrl4Q` |
| MD-14 | `commercial-holiday-decorators` | commercialholidaydecorators.ca (+ lobbydecorating.ca) | `0x4AAAAAAFgyIiLOJvE0DekY` | widget created 2026-10-22 (MD-02 was at its 10-hostname limit) |
| MD-14 | `backyard-courts-direct` | backyardcourtsdirect.ca | `0x4AAAAAAFgyIiLOJvE0DekY` | apex is on the MD-14 widget and in the live Worker (checked 2026-12-13); www not on the widget |
| MD-14 | `court-kits` | courtkits.ca | `0x4AAAAAAFgyIiLOJvE0DekY` | apex is on the MD-14 widget and in the live Worker (checked 2026-12-13); www not on the widget |
| MD-14 | `permanent-lighting-london` | permanentlightinglondon.ca | `0x4AAAAAAFgyIiLOJvE0DekY` | apex added to the MD-14 widget + Worker redeployed 2026-12-13 (www redirects to apex) |
| MD-14 | `permanent-lighting-woodstock` | permanentlightingwoodstock.ca | `0x4AAAAAAFgyIiLOJvE0DekY` | apex added to the MD-14 widget + Worker redeployed 2026-12-13 (www redirects to apex); MD-14 widget now 8 of 10 hostnames |
| MD-03 | `concrete-driveways-ca` | concretedriveways.ca | `0x4AAAAAADXeqw5EIxIy1kBT` |
| MD-03 | `concrete-tilsonburg` | concretetilsonburg.ca | `0x4AAAAAADXeqw5EIxIy1kBT` |
| MD-03 | `deck-heroes` | deckheroes.ca | `0x4AAAAAADXeqw5EIxIy1kBT` |
| MD-03 | `deck-medic` | deckmedic.ca | `0x4AAAAAADXeqw5EIxIy1kBT` |
| MD-03 | `deck-restaining-ca` | deckrestaining.ca | `0x4AAAAAADXeqw5EIxIy1kBT` |
| MD-04 | `deckstain` | deckstain.ca | `0x4AAAAAADXerJyobPe6aoAR` |
| MD-04 | `festive-holiday-lighting` | festiveholidaylighting.ca | `0x4AAAAAADXerJyobPe6aoAR` |
| MD-04 | `forevercabinets` | forevercabinets.ca | `0x4AAAAAADXerJyobPe6aoAR` |
| MD-05 | `get-legal-basements` | getlegalbasements.ca | `0x4AAAAAADXerarSEfHtSa8U` |
| MD-05 | `gta-christmas-lights` | gtachristmaslighting.ca | `0x4AAAAAADXerarSEfHtSa8U` |
| MD-05 | `halton-glow-lighting` | haltonglowlighting.ca | `0x4AAAAAADXerarSEfHtSa8U` |
| MD-06 | `holiday-lights-direct` | holidaylightsdirect.ca | `0x4AAAAAADXeroRTS-DACiRW` |
| MD-06 | `hot-tub-pads` | hottubpads.ca | `0x4AAAAAADXeroRTS-DACiRW` |
| MD-07 | `illumi-track-lights` | illumitracklights.ca | `0x4AAAAAADXer-k_vf_2nWrZ` |
| MD-07 | `lcf-web` | londonconcreteforming.ca | `0x4AAAAAADXer-k_vf_2nWrZ` |
| MD-07 | `london-concrete-forming` | londonconcreteforming.ca | `0x4AAAAAADXer-k_vf_2nWrZ` |
| MD-07 | `km-kitchen-renovations` | kmkitchenrenovations.ca | `0x4AAAAAADXer-k_vf_2nWrZ` |
| MD-07 | `london-concrete-sealing` | londonconcretesealing.ca | `0x4AAAAAADXer-k_vf_2nWrZ` |
| MD-08 | `london-deck-builder` | londondeckbuilder.ca | `0x4AAAAAADXesI_x9qC6ztVo` |
| MD-08 | `london-fence-installer` | londonfenceinstaller.ca | `0x4AAAAAADXesI_x9qC6ztVo` |
| MD-08 | `london-retaining-walls` | londonretainingwalls.ca | `0x4AAAAAADXesI_x9qC6ztVo` |
| MD-08 | `masterdecker-web` | masterdecker.com | `0x4AAAAAADXesI_x9qC6ztVo` |
| MD-09 | `matt-druzcz-real-estate` | mattdruzcz.ca | `0x4AAAAAADXesbgG3_xVYc5b` |
| MD-09 | `ontario-light-shows` | ontariolightshows.ca | `0x4AAAAAADXesbgG3_xVYc5b` |
| MD-09 | `ontario-ramp-solutions` | ontariorampsolutions.ca | `0x4AAAAAADXesbgG3_xVYc5b` |
| MD-10 | `optimum-hvac` | optimumhvac.ca | `0x4AAAAAADXesqRDh-_yLbkh` |
| MD-10 | `permanent-lighting-direct` | permanentlightingdirect.ca | `0x4AAAAAADXesqRDh-_yLbkh` |
| MD-10 | `ready-kitchens` | readykitchens.ca | `0x4AAAAAADXesqRDh-_yLbkh` |
| MD-10 | `restore-my-deck` | restoremydeck.ca | `0x4AAAAAADXesqRDh-_yLbkh` |
| MD-11 | `service-excellence-awards` | serviceexcellenceawards.ca | `0x4AAAAAADXes3pUk4chWGDN` |
| MD-11 | `spotless-deck-staining` | spotlessdeckstaining.ca | `0x4AAAAAADXes3pUk4chWGDN` |
| MD-11 | `spotless-property-cleaning` | spotlesspropertycleaning.ca | `0x4AAAAAADXes3pUk4chWGDN` |
| MD-12 | `toronto-deck-stainers` | torontodeckstainers.ca | `0x4AAAAAADXetJL8ofEdIMn-` |
| MD-12 | `total-brantford-concrete` | totalbrantfordconcrete.ca | `0x4AAAAAADXetJL8ofEdIMn-` |
| MD-12 | `tricity-concrete-sealing` | tricityconcretesealing.ca | `0x4AAAAAADXetJL8ofEdIMn-` |
| MD-13 | `woodstock-concrete-forming` | woodstockconcreteforming.ca | `0x4AAAAAADXetRNHN8PdanEk` |
| MD-13 | `woodstock-concrete-pros` | woodstockconcretepros.ca | `0x4AAAAAADXetRNHN8PdanEk` |
| MD-13 | `woodstock-deck-and-fence` | woodstockdeckandfence.ca | `0x4AAAAAADXetRNHN8PdanEk` |
| MD-13 | `resonate-lighting` | resonatelighting.com | `0x4AAAAAADXetRNHN8PdanEk` | **hostname not yet added in CF dashboard (Worker map updated 2026-10-20) — add it to the MD-13 widget, or create MD-14 if MD-13 is at its hostname limit** |

## Zones not mapped to a Vercel project

| Zone | Group | Site key (when project is created) |
|---|---|---|
| 1stchoicebasementrenovations.ca | MD-01 | `0x4AAAAAADXeqV66AiVqKTne` |
| azpatiosdriveways.ca | MD-01 | `0x4AAAAAADXeqV66AiVqKTne` |
| ~~christmaslightslondon.ca~~ | MD-02 | `0x4AAAAAADXeqnHhIPVYrl4Q` | → moved to main table |
| classicchristmaslighting.ca | MD-02 | `0x4AAAAAADXeqnHhIPVYrl4Q` |
| commercialholidaydecor.ca | MD-02 | `0x4AAAAAADXeqnHhIPVYrl4Q` |
| deckrevitalize.ca | MD-04 | `0x4AAAAAADXerJyobPe6aoAR` |
| foreverecabinets.ca | MD-04 | `0x4AAAAAADXerJyobPe6aoAR` |
| foreverlights.ca | MD-05 | `0x4AAAAAADXerarSEfHtSa8U` |
| ~~gtachristmaslighting.ca~~ | MD-05 | `0x4AAAAAADXerarSEfHtSa8U` | → moved to main table |
| heateddrivewaypros.ca | MD-05 | `0x4AAAAAADXerarSEfHtSa8U` |
| holidaylightsupplies.ca | MD-06 | `0x4AAAAAADXeroRTS-DACiRW` |
| homeenhance.ca | MD-06 | `0x4AAAAAADXeroRTS-DACiRW` |
| homeserviceawards.ca | MD-06 | `0x4AAAAAADXeroRTS-DACiRW` |
| ~~kmkitchenrenovations.ca~~ | MD-07 | `0x4AAAAAADXer-k_vf_2nWrZ` | → moved to main table |
| listinglift.ca | MD-07 | `0x4AAAAAADXer-k_vf_2nWrZ` |
| ~~londonconcretesealing.ca~~ | MD-07 | `0x4AAAAAADXer-k_vf_2nWrZ` | → moved to main table |
| masterdecker.app | MD-08 | `0x4AAAAAADXesI_x9qC6ztVo` |
| mortgage-right.ca | MD-09 | `0x4AAAAAADXesbgG3_xVYc5b` |
| mregresswindow.ca | MD-09 | `0x4AAAAAADXesbgG3_xVYc5b` |
| readysealdirect.ca | MD-10 | `0x4AAAAAADXesqRDh-_yLbkh` |
| rtacabinetscanada.ca | MD-11 | `0x4AAAAAADXes3pUk4chWGDN` |
| seniorsafe.ca | MD-11 | `0x4AAAAAADXes3pUk4chWGDN` |
| tentasticpartyrentals.ca | MD-12 | `0x4AAAAAADXetJL8ofEdIMn-` |
| weinstallchristmaslights.ca | MD-12 | `0x4AAAAAADXetJL8ofEdIMn-` |
| MD-13 | `weinstallgoveelights` | weinstallgoveelights.ca | `0x4AAAAAADXetRNHN8PdanEk` |