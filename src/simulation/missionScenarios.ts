
import { MissionScenario } from '../types/survey';

export const MISSION_SCENARIOS: MissionScenario[] = [
  {
    id: 'north-sea-ghostnet',
    name: 'Mission GhostNet Alpha — North Sea Offshore Grid',
    code: 'NS-AUV-042',
    regionName: 'Dogger Bank / Forties Field Sector 12-B',
    coordinatesString: '56.4820° N, 3.2140° E',
    description: 'Autonomous high-resolution side-scan sonar sweep targeting abandoned fishing gear and industrial debris in active commercial fishing corridors.',
    centerLat: 56.482,
    centerLon: 3.214,
    baseDepthM: 42.6,
    totalDistanceKm: 8.4,
    estimatedDurationMin: 45,
    habitat: 'Temperate North Sea sandy benthic basin & decommissioned seabed pipelines',
    waypoints: [
      {
        lat: 56.482,
        lon: 3.214,
        depthM: 41.2,
        title: 'Survey Ingress Point (Alpha-1)'
      },
      {
        lat: 56.4835,
        lon: 3.2172,
        depthM: 42.0,
        title: 'Seabed Bathymetry Scan (Alpha-2)'
      },
      {
        lat: 56.4852,
        lon: 3.2215,
        depthM: 42.6,
        title: 'Subsea Ridge Acoustic Track (Alpha-3)',
        anomaly: {
          id: 'ANOMALY-NS-001',
          type: 'GHOST_NET',
          category: 'ARTIFICIAL',
          label: 'Monofilament Trawl Ghost Net',
          description: 'High-density synthetic gillnet/trawl section (~120m²) tangled over an abandoned subsea wellhead assembly, creating an active entanglement death trap.',
          confidence: 0.94,
          initialConfidence: 0.64,
          framesObserved: 4,
          requiredFrames: 3,
          confirmationState: 'CONFIRMED',
          coordinates: { lat: 56.4852, lon: 3.2215 },
          depthMeters: 42.6, dimensions: { lengthM: 14.2, widthM: 8.5, heightM: 2.8 },
          acousticProfile: {
            frequencyKHz: 450,
            snrDb: 26.4,
            backscatterIntensity: 88,
            shadowLengthMeters: 9.4,
            echoWidthMeters: 14.0,
            multiPingConfidence: [0.64, 0.79, 0.91, 0.94]
          },
          detectionTimestamp: '10:41:34 UTC',
          targetWaypointIndex: 2,
          boundingBox: { x: 34, y: 38, w: 32, h: 26 },
          marineRisk: {
            overallRisk: 'CRITICAL',
            habitatType: 'North Sea Marine Protected Buffer',
            affectedSpeciesCount: 4,
            meshEntanglementHazard: 'Active 90mm diamond monofilament mesh with high tensile trapping capacity',
            recommendedMitigation: 'Immediate ROV acoustic beacon placement and priority surface retrieval salvage vessel dispatch.',
            speciesList: [
              {
                name: 'Harbor Porpoise',
                scientificName: 'Phocoena phocoena',
                icon: '🐬',
                riskLevel: 'HIGH',
                observedInVicinity: true,
                status: 'OBSERVED_VICINITY',
                iucnStatus: 'VULNERABLE',
                entanglementRisk: 'Severe risk of echolocation confusion and asphyxiation in vertical netting',
                notes: 'Acoustic clicks detected within 450m radius of anomaly position.'
              },
              {
                name: 'Atlantic Cod (Breeding Stock)',
                scientificName: 'Gadus morhua',
                icon: '🐟',
                riskLevel: 'HIGH',
                observedInVicinity: true,
                status: 'OBSERVED_VICINITY',
                iucnStatus: 'VULNERABLE',
                entanglementRisk: 'Ongoing entrapment of demersal finfish acting as continuous ghost bait',
                notes: 'Multiple acoustic echo clusters observed inside net pocket.'
              },
              {
                name: 'Grey Seal',
                scientificName: 'Halichoerus grypus',
                icon: '🦭',
                riskLevel: 'MEDIUM',
                observedInVicinity: false,
                status: 'POTENTIALLY_AT_RISK',
                iucnStatus: 'LEAST_CONCERN',
                entanglementRisk: 'Foraging dives into net interior pose drowning risk',
                notes: 'Known haul-out colony 6.2 nautical miles northeast.'
              },
              {
                name: 'Basking Shark',
                scientificName: 'Cetorhinus maximus',
                icon: '🦈',
                riskLevel: 'LOW',
                observedInVicinity: false,
                status: 'POTENTIALLY_AT_RISK',
                iucnStatus: 'ENDANGERED',
                entanglementRisk: 'Filter-feeding passes through midwater net canopy',
                notes: 'Seasonal migration corridor during summer upwelling.'
              }
            ]
          },
          diverSafety: {
            safetyStatus: 'NOT_SAFE_FOR_DIVE',
            overallScore: 28,
            entanglementRisk: 'HIGH',
            depthRisk: 'DEEP_RESTRICTED',
            visibilityMeters: 3.2,
            currentKnots: 1.6,
            waterTempCelsius: 8.4,
            primaryReason: 'Extreme depth (42.6m) combined with loose monofilament snare loops and strong cross-currents.',
            recommendation: 'Human diving prohibited. Deploy work-class ROV with hydraulic guillotine cutters before allowing divers.',
            advisoryDisclaimer: 'ADVISORY PROTOTYPE: Safety algorithm output only. Real missions mandate Dive Supervisor & HSE clearance.',
            canAlertDivers: false
          },
          operatorDecision: 'PENDING'
        }
      },
      {
        lat: 56.4868,
        lon: 3.2255,
        depthM: 43.1,
        title: 'Acoustic Swath Verification (Alpha-4)'
      },
      {
        lat: 56.4885,
        lon: 3.2301,
        depthM: 44.0,
        title: 'Pipeline Crossing Zone (Alpha-5)',
        anomaly: {
          id: 'NATURAL-NS-002',
          type: 'ROCK_OUTCROP',
          category: 'NATURAL',
          label: 'Granite Benthic Ridge',
          description: 'Natural glacial granite boulder field with high acoustic reflectivity and sharp sonar shadow profile.',
          confidence: 0.98,
          initialConfidence: 0.89,
          framesObserved: 3,
          requiredFrames: 2,
          confirmationState: 'CONFIRMED',
          coordinates: { lat: 56.4885, lon: 3.2301 },
          depthMeters: 44.0, dimensions: { lengthM: 6.2, widthM: 4.1, heightM: 3.2 },
          acousticProfile: {
            frequencyKHz: 450,
            snrDb: 31.2,
            backscatterIntensity: 95,
            shadowLengthMeters: 11.2,
            echoWidthMeters: 6.0,
            multiPingConfidence: [0.89, 0.95, 0.98]
          },
          detectionTimestamp: '10:48:12 UTC',
          targetWaypointIndex: 4,
          boundingBox: { x: 55, y: 25, w: 24, h: 22 },
          marineRisk: {
            overallRisk: 'LOW',
            habitatType: 'Natural Hard-Bottom Reef Nursery',
            affectedSpeciesCount: 0,
            meshEntanglementHazard: 'None (Natural geological feature)',
            recommendedMitigation: 'No intervention required. Safe biodiversity substrate.',
            speciesList: []
          },
          diverSafety: {
            safetyStatus: 'CAUTION',
            overallScore: 62,
            entanglementRisk: 'NONE',
            depthRisk: 'DEEP_RESTRICTED',
            visibilityMeters: 4.5,
            currentKnots: 1.2,
            waterTempCelsius: 8.2,
            primaryReason: 'Natural rocky outcrop with no snare hazards, but depth exceeds standard recreational limits (44.0m).',
            recommendation: 'Commercial mixed-gas or trimix diving required if direct visual inspection is scheduled.',
            advisoryDisclaimer: 'ADVISORY PROTOTYPE: Requires qualified Dive Master verification.',
            canAlertDivers: true
          },
          operatorDecision: 'CONTINUED_SURVEY'
        }
      },
      {
        lat: 56.491,
        lon: 3.236,
        depthM: 43.5,
        title: 'Mission Egress Waypoint (Alpha-6)'
      }
    ]
  },
  {
    id: 'great-barrier-reef',
    name: 'Mission CoralGuard — Great Barrier Reef Sector 7',
    code: 'GBR-AUV-109',
    regionName: 'Ribbon Reefs Outer Shelf (Sector 7-C)',
    coordinatesString: '14.6520° S, 145.4850° E',
    description: 'Autonomous shallow-water reef bathymetric survey for marine debris and lost gillnets threatening sea turtle nesting tracks.',
    centerLat: -14.652,
    centerLon: 145.485,
    baseDepthM: 24.5,
    totalDistanceKm: 6.2,
    estimatedDurationMin: 35,
    habitat: 'Coral bommies, sandy spurs and sea turtle foraging lagoons',
    waypoints: [
      {
        lat: -14.652,
        lon: 145.485,
        depthM: 22.0,
        title: 'Reef Edge Ingress (Beta-1)'
      },
      {
        lat: -14.6505,
        lon: 145.4878,
        depthM: 24.5,
        title: 'Lagoon Channel Sweep (Beta-2)',
        anomaly: {
          id: 'ANOMALY-GBR-001',
          type: 'GHOST_NET',
          category: 'ARTIFICIAL',
          label: 'Drifting Polypropylene Coral Net',
          description: 'Submerged commercial nylon gillnet smothering Acropora coral heads with live Green Sea Turtle observed nearby.',
          confidence: 0.92,
          initialConfidence: 0.68,
          framesObserved: 3,
          requiredFrames: 3,
          confirmationState: 'CONFIRMED',
          coordinates: { lat: -14.6505, lon: 145.4878 },
          depthMeters: 24.5, dimensions: { lengthM: 9.8, widthM: 5.2, heightM: 1.9 },
          acousticProfile: {
            frequencyKHz: 900,
            snrDb: 28.1,
            backscatterIntensity: 84,
            shadowLengthMeters: 6.2,
            echoWidthMeters: 9.5,
            multiPingConfidence: [0.68, 0.82, 0.92]
          },
          detectionTimestamp: '14:18:22 UTC',
          targetWaypointIndex: 1,
          boundingBox: { x: 28, y: 44, w: 36, h: 28 },
          marineRisk: {
            overallRisk: 'CRITICAL',
            habitatType: 'UNESCO World Heritage Coral Reef System',
            affectedSpeciesCount: 3,
            meshEntanglementHazard: 'Lightweight high-tensile polypropylene mesh prone to coral smothering and turtle entanglement',
            recommendedMitigation: 'Deploy tactical diver recovery team with mesh shears; safe dive window available.',
            speciesList: [
              {
                name: 'Green Sea Turtle',
                scientificName: 'Chelonia mydas',
                icon: '🐢',
                riskLevel: 'HIGH',
                observedInVicinity: true,
                status: 'OBSERVED_VICINITY',
                iucnStatus: 'ENDANGERED',
                entanglementRisk: 'Immediate flipper snag and drowning hazard during surfacing ascents',
                notes: 'Individual turtle spotted 18 meters east of net anchor point.'
              },
              {
                name: 'Giant Manta Ray',
                scientificName: 'Mobula birostris',
                icon: '🦈',
                riskLevel: 'MEDIUM',
                observedInVicinity: true,
                status: 'OBSERVED_VICINITY',
                iucnStatus: 'ENDANGERED',
                entanglementRisk: 'Cephalic fin snags while feeding along channel current',
                notes: 'Subsurface acoustic signature detected in channel plume.'
              },
              {
                name: 'Blacktip Reef Shark',
                scientificName: 'Carcharhinus melanopterus',
                icon: '🦈',
                riskLevel: 'MEDIUM',
                observedInVicinity: false,
                status: 'POTENTIALLY_AT_RISK',
                iucnStatus: 'VULNERABLE',
                entanglementRisk: 'Gilling hazard when hunting trapped baitfish',
                notes: 'Reef resident population active in sector.'
              }
            ]
          },
          diverSafety: {
            safetyStatus: 'SAFE_TO_DIVE',
            overallScore: 86,
            entanglementRisk: 'MEDIUM',
            depthRisk: 'SHALLOW_SAFE',
            visibilityMeters: 18.5,
            currentKnots: 0.4,
            waterTempCelsius: 26.8,
            primaryReason: 'Optimal depth (24.5m), exceptional visibility (>18m), calm lagoon currents, and secured net anchor points.',
            recommendation: 'Safe for trained 2-person recovery dive team equipped with line-cutters and lift bags.',
            advisoryDisclaimer: 'ADVISORY PROTOTYPE: Operator must cross-check dive tables and local tides.',
            canAlertDivers: true
          },
          operatorDecision: 'PENDING'
        }
      },
      {
        lat: -14.6485,
        lon: 145.4912,
        depthM: 25.1,
        title: 'Outer Barrier Ridge (Beta-3)'
      },
      {
        lat: -14.646,
        lon: 145.495,
        depthM: 23.8,
        title: 'Egress Point (Beta-4)'
      }
    ]
  },
  {
    id: 'andaman-trench',
    name: 'Mission DeepCrest — Andaman Archipelago Boundary',
    code: 'AND-AUV-215',
    regionName: 'Havelock Deep Seafloor Chasm (Sector 9)',
    coordinatesString: '11.7450° N, 92.6500° E',
    description: 'Deep-water bathymetric intelligence scanning for sunken shipping debris, lost longlines, and industrial pipes.',
    centerLat: 11.745,
    centerLon: 92.65,
    baseDepthM: 58.2,
    totalDistanceKm: 11.5,
    estimatedDurationMin: 55,
    habitat: 'Volcanic shelf drop-off & deep pelagic migration trench',
    waypoints: [
      {
        lat: 11.745,
        lon: 92.65,
        depthM: 52.0,
        title: 'Deep Trench Entry (Gamma-1)'
      },
      {
        lat: 11.748,
        lon: 92.655,
        depthM: 56.4,
        title: 'Abyssal Ridge Track (Gamma-2)'
      },
      {
        lat: 11.751,
        lon: 92.661,
        depthM: 58.2,
        title: 'Debris Anomaly Zone (Gamma-3)',
        anomaly: {
          id: 'ANOMALY-AND-001',
          type: 'INDUSTRIAL_PIPE',
          category: 'ARTIFICIAL',
          label: 'Submerged Steel Pipeline with Snagged Cable',
          description: 'Corroded 0.8m diameter steel industrial pipeline section with heavy steel mooring cable creating acoustic shadow.',
          confidence: 0.91,
          initialConfidence: 0.72,
          framesObserved: 4,
          requiredFrames: 3,
          confirmationState: 'CONFIRMED',
          coordinates: { lat: 11.751, lon: 92.661 },
          depthMeters: 58.2, dimensions: { lengthM: 18.5, widthM: 1.2, heightM: 1.1 },
          acousticProfile: {
            frequencyKHz: 450,
            snrDb: 29.5,
            backscatterIntensity: 92,
            shadowLengthMeters: 14.5,
            echoWidthMeters: 18.0,
            multiPingConfidence: [0.72, 0.83, 0.89, 0.91]
          },
          detectionTimestamp: '18:04:45 UTC',
          targetWaypointIndex: 2,
          boundingBox: { x: 40, y: 30, w: 42, h: 18 },
          marineRisk: {
            overallRisk: 'MEDIUM',
            habitatType: 'Deep Benthic Pelagic Corridor',
            affectedSpeciesCount: 2,
            meshEntanglementHazard: 'Rigid cable snag risk for deep-diving cetaceans and dugongs',
            recommendedMitigation: 'Schedule heavy-lift salvage barge with crane winch.',
            speciesList: [
              {
                name: 'Dugong',
                scientificName: 'Dugong dugon',
                icon: '🦭',
                riskLevel: 'HIGH',
                observedInVicinity: false,
                status: 'POTENTIALLY_AT_RISK',
                iucnStatus: 'VULNERABLE',
                entanglementRisk: 'Seagrass grazing near deep shelf margin',
                notes: 'Protected population monitored along coastal shallows.'
              },
              {
                name: 'Scalloped Hammerhead',
                scientificName: 'Sphyrna lewini',
                icon: '🦈',
                riskLevel: 'LOW',
                observedInVicinity: true,
                status: 'OBSERVED_VICINITY',
                iucnStatus: 'CRITICALLY_ENDANGERED',
                entanglementRisk: 'Cruising chasm thermocline',
                notes: 'Tracked passing through trench acoustic gate.'
              }
            ]
          },
          diverSafety: {
            safetyStatus: 'NOT_SAFE_FOR_DIVE',
            overallScore: 15,
            entanglementRisk: 'HIGH',
            depthRisk: 'EXTREME_RESTRICTED',
            visibilityMeters: 2.1,
            currentKnots: 2.2,
            waterTempCelsius: 12.1,
            primaryReason: 'Extreme depth (58.2m) exceeds standard diving tables. High rip current and zero natural light.',
            recommendation: 'Autonomous ROV / salvage vessel only. Diver entry strictly prohibited.',
            advisoryDisclaimer: 'ADVISORY PROTOTYPE: Hazardous deep waters.',
            canAlertDivers: false
          },
          operatorDecision: 'PENDING'
        }
      },
      {
        lat: 11.755,
        lon: 92.668,
        depthM: 59.0,
        title: 'Trench Egress (Gamma-4)'
      }
    ]
  }
];
