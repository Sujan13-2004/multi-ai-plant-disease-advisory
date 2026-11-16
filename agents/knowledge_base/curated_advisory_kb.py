"""
Curated Agricultural Knowledge Base for PRJ-17 Advisory Agent (Component 6).
Contains complete, verified agricultural guidance for all 38 PlantVillage classes:
- 14 Crops: Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Pepper (bell), Potato, Raspberry, Soybean, Squash, Strawberry, Tomato
- 26 Disease categories + 12 Healthy plant status categories
- Verified scientific citations: ICAR (IIHR, CPRI, CITH, IIMR, IISR, IIVR, NRCG, CCRI), State Agricultural Universities (UAS Bangalore, UAS Dharwad), and international land-grant extension services (Cornell, UC Davis, Purdue, Penn State, Ohio State).
- Strict adherence: Zero unsupported chemical or synthetic pesticide dosages.
"""

from typing import Dict, Any, Optional

CURATED_KNOWLEDGE_BASE: Dict[str, Dict[str, Any]] = {   'Apple___Apple_scab': {   'crop': 'Apple',
                              'disease': 'Apple Scab',
                              'pathogen': 'Venturia inaequalis (Ascomycete fungus)',
                              'symptoms': [   'Olive-green to dull brownish velvety spots with indistinct '
                                              'margins developing on young leaves.',
                                              'Lesions turn olive-black, corky, and distorted as leaf tissue '
                                              'thickens.',
                                              'Severely affected leaves yellow, curl, and drop prematurely, '
                                              'leading to summer defoliation.',
                                              'Fruit develops circular, brown, roughened scabby lesions that '
                                              'crack and stunt fruitlet growth.'],
                              'causes_and_conditions': 'The pathogen overwinters as pseudothecia in dead '
                                                       'fallen apple leaves on the orchard floor. Primary '
                                                       'ascospores are released in spring during rainy '
                                                       'periods coinciding with bud break. Infection '
                                                       'requires continuous leaf wetness of 9 to 28 hours at '
                                                       'temperatures between 15°C and 24°C.',
                              'spread_and_transmission': 'Primary ascospores are forcefully discharged into '
                                                         'air currents during rain events and carried into '
                                                         'tree canopies. Secondary conidia are produced '
                                                         'profusely on established foliar lesions and washed '
                                                         'or splashed by rain onto young foliage and fruit.',
                              'cultural_management': [   'Rake, shred, or deep-incorporate fallen autumn '
                                                         'leaves to eliminate overwintering fungal inoculum.',
                                                         'Prune tree canopies annually during winter '
                                                         'dormancy to open the canopy for rapid air drying '
                                                         'and sunlight penetration.',
                                                         'Irrigate through ground-level drip systems; '
                                                         'strictly avoid overhead sprinkler irrigation that '
                                                         'extends foliar wetness.',
                                                         'Maintain clean, weed-free tree strips under '
                                                         'canopies to prevent humidity pockets.'],
                              'organic_biological_methods': [   'Apply certified bio-fungicides based on '
                                                                'Bacillus subtilis or Bacillus '
                                                                'amyloliquefaciens at green tip through '
                                                                'petal fall.',
                                                                'Deploy certified sulfur or potassium '
                                                                'bicarbonate foliar sprays during critical '
                                                                'spring infection windows.',
                                                                'Spray certified cold-pressed neem seed oil '
                                                                'formulations as a preventative foliar '
                                                                'barrier.'],
                              'preventative_measures': [   'Plant resistant apple cultivars such as Liberty, '
                                                           'Prima, Freedom, Enterprise, or GoldRush.',
                                                           'Spray 5% urea onto fallen autumn leaves before '
                                                           'leaf-fall to accelerate microbial decomposition.',
                                                           'Select orchard sites on elevated slopes with '
                                                           'excellent air drainage.'],
                              'expert_consultation_guidance': 'If foliar scab lesions appear on more than 5% '
                                                              'of spur leaves before the petal-fall stage, '
                                                              'consult your district horticulture officer or '
                                                              'ICAR-CITH Srinagar / SKUAST-K KVK extension '
                                                              'clinic for regional warning index advisories.',
                              'source_institution': 'ICAR-CITH (Central Institute of Temperate Horticulture, '
                                                    'Srinagar) & Cornell Cooperative Extension',
                              'source_title': 'Integrated Management of Apple Scab and CITH Apple Package of '
                                              'Practices',
                              'source_url': 'https://cith.icar.gov.in/ & '
                                            'https://nysipm.cornell.edu/agriculture/fruits/apple-ipm/',
                              'date_accessed': '2026-11-16',
                              'verified_status': 'verified'},
    'Apple___Black_rot': {   'crop': 'Apple',
                             'disease': 'Black Rot (Frogeye Leaf Spot)',
                             'pathogen': 'Botryosphaeria obtusa (Fungus)',
                             'symptoms': [   'Small circular purple spots on leaves expanding to 4-5 mm with '
                                             "tan centers and dark margins ('frogeye' appearance).",
                                             'Cankers develop on scaffold limbs and bark, causing sunken, '
                                             'cracked, and blistered wood.',
                                             'Fruit lesions begin as brown sunken spots with concentric '
                                             'alternating light and dark zones.',
                                             'Infected fruit rots completely, turning coal-black, leathery, '
                                             'and shriveled into persistent mummies.'],
                             'causes_and_conditions': 'The fungus overwinters in dead wood, pruning stubs, '
                                                      'fire-blight strikes, and mummified fruit left hanging '
                                                      'on trees. Conidia and ascospores release during warm '
                                                      'spring rains (20°C to 27°C) when leaves remain wet '
                                                      'for 4 to 9 hours.',
                             'spread_and_transmission': 'Conidia are rain-splashed from cankers and mummies '
                                                        'onto nearby leaves and fruit. Ascospores are '
                                                        'windblown over longer orchard distances. Entry '
                                                        'occurs through stomata, leaf wounds, or insect '
                                                        'feeding sites.',
                             'cultural_management': [   'Prune out dead limbs, cankers, and fire-blighted '
                                                        'twigs during dry dormant periods, cutting 15 cm '
                                                        'below visible margins.',
                                                        'Collect and burn or bury all mummified fruit from '
                                                        'trees and the ground before spring bud break.',
                                                        'Burn or chip all orchard pruning brush immediately; '
                                                        'do not leave dead wood piles near the orchard.'],
                             'organic_biological_methods': [   'Apply bio-approved copper octanoate or '
                                                               'copper hydroxide sprays during dormant and '
                                                               'green-tip stages.',
                                                               'Deploy foliar bio-antagonist sprays of '
                                                               'Bacillus subtilis during spring vegetative '
                                                               'flushes.',
                                                               'Apply protective sulfur formulations from '
                                                               'tight cluster through cover sprays.'],
                             'preventative_measures': [   'Maintain tree vigor through balanced soil '
                                                          'nutrition; avoid excess nitrogen that stimulates '
                                                          'overly succulent growth.',
                                                          'Protect bark from mechanical injury and winter '
                                                          'sunscald by whitewashing lower trunks.',
                                                          'Sanitize pruning equipment with 70% isopropyl '
                                                          'alcohol between trees.'],
                             'expert_consultation_guidance': 'If limb cankers girdle more than 25% of major '
                                                             'scaffold branches or limb dieback spreads '
                                                             'rapidly, contact your local KVK or state '
                                                             'horticulture development specialist for limb '
                                                             'surgery protocols.',
                             'source_institution': 'ICAR-CITH Srinagar & Penn State Extension Tree Fruit '
                                                   'Production Guide',
                             'source_title': 'Apple Black Rot and Frogeye Leaf Spot Identification and '
                                             'Management',
                             'source_url': 'https://cith.icar.gov.in/ & '
                                           'https://extension.psu.edu/apple-disease-black-rot',
                             'date_accessed': '2026-11-16',
                             'verified_status': 'verified'},
    'Apple___Cedar_apple_rust': {   'crop': 'Apple',
                                    'disease': 'Cedar Apple Rust',
                                    'pathogen': 'Gymnosporangium juniperi-virginianae (Heteroecious '
                                                'basidiomycete fungus)',
                                    'symptoms': [   'Small, pale yellow spots on upper leaf surfaces that '
                                                    'enlarge into bright orange-yellow circular lesions.',
                                                    'Tiny black fruiting bodies (pycnia) appear in the '
                                                    'center of orange leaf spots exuding sweet drops.',
                                                    'Cylindrical tube-like projections (aecia) form on leaf '
                                                    'undersides, splitting open to release powdery rusty '
                                                    'spores.',
                                                    'Infected leaves turn yellow and drop prematurely; fruit '
                                                    'may develop chlorotic surface spots.'],
                                    'causes_and_conditions': 'Requires two alternating hosts to complete its '
                                                             'two-year life cycle: apple and Eastern red '
                                                             'cedar/juniper. In spring, galls on junipers '
                                                             'swell during warm rains (10°C to 24°C) and '
                                                             'extrude orange gelatinous telial horns.',
                                    'spread_and_transmission': 'Basidiospores released from gelatinous '
                                                               'juniper horns are carried on wind currents '
                                                               'up to 2-3 km to infect young apple leaves. '
                                                               'Aeciospores produced on apple leaves in late '
                                                               'summer blow back to reinfect nearby '
                                                               'junipers.',
                                    'cultural_management': [   'Remove all Eastern red cedar and ornamental '
                                                               'juniper trees within a 500-meter perimeter '
                                                               'of the apple orchard.',
                                                               'Hand-prune and destroy galls from nearby '
                                                               'ornamental junipers during winter before '
                                                               'spring rains activate telia.',
                                                               'Ensure wide tree spacing and prune apple '
                                                               'canopies to encourage rapid leaf drying.'],
                                    'organic_biological_methods': [   'Apply certified wettable sulfur or '
                                                                      'copper hydroxide from pink bud stage '
                                                                      'through bloom at 7-10 day intervals.',
                                                                      'Apply Bacillus subtilis bio-fungicide '
                                                                      'sprays prior to anticipated warm '
                                                                      'rainy spring infection periods.'],
                                    'preventative_measures': [   'Plant rust-resistant or immune apple '
                                                                 'cultivars such as Redfree, Liberty, '
                                                                 "Freedom, or William's Pride.",
                                                                 'Scout nearby windbreaks and ornamental '
                                                                 'plantings annually for juniper gall '
                                                                 'reservoirs.',
                                                                 'Avoid establishing new apple blocks in '
                                                                 'proximity to dense wild cedar woodlands.'],
                                    'expert_consultation_guidance': 'If severe foliar infection leads to '
                                                                    'more than 15% defoliation on young '
                                                                    'non-bearing apple trees, contact your '
                                                                    'district horticulture officer or KVK '
                                                                    'specialist to evaluate community-wide '
                                                                    'cedar host management.',
                                    'source_institution': 'ICAR-CITH Srinagar & University of Missouri '
                                                          'Extension',
                                    'source_title': 'Cedar Apple Rust Biology, Alternate Hosts, and '
                                                    'Non-Chemical Cultural Control',
                                    'source_url': 'https://cith.icar.gov.in/ & '
                                                  'https://extension.missouri.edu/publications/g6025',
                                    'date_accessed': '2026-11-16',
                                    'verified_status': 'verified'},
    'Apple___healthy': {   'crop': 'Apple',
                           'disease': 'Healthy Plant',
                           'pathogen': 'None (Disease-free)',
                           'symptoms': [   'Lush, uniform deep-green ovate leaves with well-defined, intact '
                                           'serrated margins.',
                                           'Sturdy, vigorous annual terminal leader shoot growth (30-50 cm '
                                           'on young trees).',
                                           'Clean, smooth bark and robust spur wood free from lesions, '
                                           'cankers, galls, or powdery deposits.',
                                           'Clean, well-formed fruitlets free from cracking, russeting, or '
                                           'rot.'],
                           'causes_and_conditions': 'Maintained under optimal orchard conditions: '
                                                    'well-drained loamy soil (pH 6.0-6.8), full direct '
                                                    'sunlight, adequate chilling hours (800-1200 hours <7°C '
                                                    'depending on cultivar), and balanced annual NPK '
                                                    'nutrition.',
                           'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                      'pathogen transmission.',
                           'cultural_management': [   'Maintain clean tree basins with 3-4 inches of organic '
                                                      'mulch (wood chips or clean straw) to conserve soil '
                                                      'moisture.',
                                                      'Perform annual dormant pruning to maintain an '
                                                      'open-center or modified central leader canopy '
                                                      'architecture.',
                                                      'Supply consistent moisture via drip irrigation; avoid '
                                                      'drought stress during flowering and fruit sizing.',
                                                      'Thin excess fruitlets to 15 cm spacing along limbs to '
                                                      'optimize fruit size and prevent alternate bearing.'],
                           'organic_biological_methods': [   'Incorporate well-rotted farmyard manure (25-30 '
                                                             'kg/mature tree) or vermicompost in tree basins '
                                                             'during winter.',
                                                             'Apply foliar bio-fertilizers and seaweed '
                                                             'bio-stimulant sprays during active spring '
                                                             'vegetative flushes.'],
                           'preventative_measures': [   'Conduct routine weekly visual canopy scouting for '
                                                        'early signs of scab, powdery mildew, or aphid '
                                                        'colonies.',
                                                        'Maintain weed-free tree strips along rows to '
                                                        'eliminate competing weeds and humidity pockets.',
                                                        'Disinfect pruning tools with 70% alcohol between '
                                                        'trees during winter operations.'],
                           'expert_consultation_guidance': 'None required for healthy apple trees. Submit '
                                                           'annual leaf tissue and soil samples to your '
                                                           'district KVK or state soil testing laboratory to '
                                                           'optimize annual fertigation plans.',
                           'source_institution': 'ICAR-CITH (Central Institute of Temperate Horticulture, '
                                                 'Srinagar) & NHB',
                           'source_title': 'Good Agricultural Practices for Apple Orchard Management in '
                                           'India',
                           'source_url': 'https://cith.icar.gov.in/ & https://nhb.gov.in/',
                           'date_accessed': '2026-11-16',
                           'verified_status': 'verified'},
    'Blueberry___healthy': {   'crop': 'Blueberry',
                               'disease': 'Healthy Plant',
                               'pathogen': 'None (Disease-free)',
                               'symptoms': [   'Lustrous, deep dark-green elliptic foliage with smooth, '
                                               'intact leaf margins.',
                                               'Vigorous, upright reddish-brown primocanes and healthy '
                                               'blooming floral clusters.',
                                               'Dense, fibrous shallow root system established in acidic '
                                               'organic soil; absence of leaf blotch or dieback.'],
                               'causes_and_conditions': 'Requires strongly acidic soil pH (4.5 to 5.2), high '
                                                        'soil organic matter (>3%), consistent shallow '
                                                        'moisture without waterlogging, full sunlight, and '
                                                        'adequate winter chilling.',
                               'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                          'pathogen transmission.',
                               'cultural_management': [   'Apply a 3-4 inch layer of pine bark or aged '
                                                          'sawdust mulch over the root zone to conserve '
                                                          'moisture and maintain acidity.',
                                                          'Irrigate regularly using drip lines with '
                                                          'low-salinity, non-alkaline water (pH <6.5).',
                                                          'Prune out older, non-productive canes (>6 years '
                                                          'old) at the base during dormant winter periods.',
                                                          'Remove all blossoms during the first two growing '
                                                          'seasons to encourage strong vegetative '
                                                          'establishment.'],
                               'organic_biological_methods': [   'Apply elemental sulfur in small spring '
                                                                 'increments to maintain soil pH in the '
                                                                 '4.5-5.2 zone.',
                                                                 'Fertilize with organic fish emulsion, '
                                                                 'feather meal, or ammonium-based organic '
                                                                 'fertilizer.',
                                                                 'Inoculate root zones with ericoid '
                                                                 'mycorrhizal bio-formulations to enhance '
                                                                 'nutrient uptake.'],
                               'preventative_measures': [   'Scout bushes weekly for early signs of mummy '
                                                            'berry or anthracnose foliar spotting.',
                                                            'Ensure wide row spacing (3.0 m between rows, '
                                                            '1.0 m between plants) to optimize air drainage.',
                                                            'Avoid high-pH well water or limestone '
                                                            'amendments that induce iron chlorosis.'],
                               'expert_consultation_guidance': 'None needed for healthy blueberry plants. '
                                                               'Consult your district horticulture officer '
                                                               'or KVK if soil pH drifts above 5.5 or '
                                                               'interveinal yellowing (iron chlorosis) '
                                                               'appears on new terminal growth.',
                               'source_institution': 'Michigan State University Extension & Oregon State '
                                                     'University Extension Service',
                               'source_title': 'Blueberry Plant Health, Soil Acidification, and Field '
                                               'Management Guide',
                               'source_url': 'https://www.canr.msu.edu/blueberries/growing_blueberries/',
                               'date_accessed': '2026-11-16',
                               'verified_status': 'verified'},
    'Cherry___Powdery_mildew': {   'crop': 'Cherry',
                                   'disease': 'Powdery Mildew',
                                   'pathogen': 'Podosphaera clandestina (Fungus)',
                                   'symptoms': [   'Circular patches of powdery white to pale grayish fungal '
                                                   'growth appearing on young expanding leaves.',
                                                   'Infected leaves curl upward, cup, become distorted, and '
                                                   'feel brittle or leathery.',
                                                   'Terminal shoots become stunted and covered in white '
                                                   'powdery mycelial felt.',
                                                   'Developing fruit may develop white powdery spots, sunken '
                                                   'russeted blemishes, and fail to mature.'],
                                   'causes_and_conditions': 'The fungus overwinters as chasmothecia in bark '
                                                            'crevices, crotches, and fallen leaf litter. '
                                                            'Favored by warm temperatures (15°C to 27°C) '
                                                            'with high relative humidity and dense, shaded '
                                                            'tree canopies. Does not require free water on '
                                                            'foliage to germinate.',
                                   'spread_and_transmission': 'Airborne conidia are produced profusely and '
                                                              'carried on wind currents across orchards. '
                                                              'Young, rapidly growing succulent leaves and '
                                                              'green fruitlets are most susceptible.',
                                   'cultural_management': [   'Prune cherry canopies annually to improve '
                                                              'interior light penetration and air movement.',
                                                              'Remove and destroy water-sprouts and root '
                                                              'suckers that create humid microclimates in '
                                                              'lower canopies.',
                                                              'Avoid excessive early-season nitrogen '
                                                              'fertilization that promotes overly succulent, '
                                                              'susceptible flushes.',
                                                              'Irrigate using ground-level micro-sprinklers '
                                                              'or drip lines; avoid overhead sprinkler '
                                                              'wetting.'],
                                   'organic_biological_methods': [   'Apply certified bio-antagonist sprays '
                                                                     'containing Bacillus subtilis or '
                                                                     'Ampelomyces quisqualis.',
                                                                     'Spray potassium bicarbonate or '
                                                                     'certified botanical neem seed oil at '
                                                                     '10-14 day intervals starting at shuck '
                                                                     'fall.',
                                                                     'Apply certified wettable sulfur sprays '
                                                                     'during pre-bloom and petal fall '
                                                                     'stages.'],
                                   'preventative_measures': [   'Monitor new terminal growth every 5 days '
                                                                'starting at shuck split.',
                                                                'Maintain wide tree spacing to maximize '
                                                                'sunlight and wind movement.',
                                                                'Promptly prune out and burn heavily '
                                                                'infected terminal shoot tips in early '
                                                                'spring.'],
                                   'expert_consultation_guidance': 'If powdery mildew affects more than 10% '
                                                                   'of new vegetative flushes before harvest '
                                                                   'or threatens green fruit, consult your '
                                                                   'district horticulture development '
                                                                   'officer or KVK specialist for approved '
                                                                   'biorational spray schedules.',
                                   'source_institution': 'ICAR-CITH Srinagar & Washington State University '
                                                         'Tree Fruit Research and Extension',
                                   'source_title': 'Cherry Powdery Mildew Identification, Biology, and '
                                                   'Organic Management',
                                   'source_url': 'https://cith.icar.gov.in/ & '
                                                 'https://treefruit.wsu.edu/crop-protection/opm/cherry-powdery-mildew/',
                                   'date_accessed': '2026-11-16',
                                   'verified_status': 'verified'},
    'Cherry___healthy': {   'crop': 'Cherry',
                            'disease': 'Healthy Plant',
                            'pathogen': 'None (Disease-free)',
                            'symptoms': [   'Smooth, lustrous emerald-green obovate leaves with finely '
                                            'serrated margins.',
                                            'Clean, healthy reddish-brown bark with prominent horizontal '
                                            'lenticels; absence of gummosis.',
                                            'Vigorous annual terminal shoot growth (25-40 cm); healthy '
                                            'blossom and spur development.',
                                            'Clean, unblemished fruit free of powdery coatings, shot-holes, '
                                            'or cracking.'],
                            'causes_and_conditions': 'Thrives in well-drained sandy-loam soils (pH 6.0-7.0), '
                                                     'full sun exposure (6-8 hours daily), adequate winter '
                                                     'chilling hours (700-1100 hours <7°C), and moderate, '
                                                     'consistent soil moisture.',
                            'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                       'pathogen transmission.',
                            'cultural_management': [   'Practice open-center or steep-leader canopy pruning '
                                                       'in summer to minimize bacterial canker infection '
                                                       'risk.',
                                                       'Maintain clean, weed-free tree basins with organic '
                                                       'straw or wood mulch to conserve moisture.',
                                                       'Water regularly during fruit sizing via drip '
                                                       'irrigation; avoid water stress followed by heavy '
                                                       'flooding.',
                                                       'Paint lower trunks with white diluted latex paint in '
                                                       'autumn to prevent winter sunscald bark cracking.'],
                            'organic_biological_methods': [   'Apply well-cured compost (20 kg/tree) in '
                                                              'early spring around the drip line.',
                                                              'Drench root zones with Trichoderma '
                                                              'bio-antagonist inoculants to support healthy '
                                                              'feeder root proliferation.',
                                                              'Apply organic foliar seaweed extracts during '
                                                              'flower bud differentiation.'],
                            'preventative_measures': [   'Conduct weekly visual scouting of leaf undersides '
                                                         'for early spider mites or mildew patches.',
                                                         'Disinfect pruning tools with 70% alcohol between '
                                                         'trees.',
                                                         'Install insect pheromone traps to monitor cherry '
                                                         'fruit fly and borer activity.'],
                            'expert_consultation_guidance': 'None needed for healthy cherry trees. Send soil '
                                                            'and leaf samples to your district KVK every two '
                                                            'seasons for routine nutrient status profiling.',
                            'source_institution': 'ICAR-CITH Srinagar & UC Davis Fruit and Nut Research and '
                                                  'Information Center',
                            'source_title': 'Cherry Tree Growth, Rootstock Selection, and Orchard '
                                            'Maintenance Guidelines',
                            'source_url': 'https://cith.icar.gov.in/ & '
                                          'https://fruitsandnuts.ucdavis.edu/crops/cherries',
                            'date_accessed': '2026-11-16',
                            'verified_status': 'verified'},
    'Corn___Cercospora_leaf_spot Gray_leaf_spot': {   'crop': 'Corn',
                                                      'disease': 'Cercospora Leaf Spot / Gray Leaf Spot',
                                                      'pathogen': 'Cercospora zeae-maydis (Fungus)',
                                                      'symptoms': [   'Small, tan spots with chlorotic halos '
                                                                      'that elongate into narrow rectangular '
                                                                      'lesions (1-6 cm long).',
                                                                      'Lesions are strictly bounded by '
                                                                      'parallel leaf veins, giving them '
                                                                      'distinct squared-off edges.',
                                                                      'Mature lesions turn grayish-brown as '
                                                                      'the fungus sporulates on leaf '
                                                                      'surfaces.',
                                                                      'Severe blighting causes extensive '
                                                                      'premature leaf death, stalk lodging, '
                                                                      'and poor ear fill.'],
                                                      'causes_and_conditions': 'Overwinters in corn residue '
                                                                               'left on the soil surface. '
                                                                               'Favored by extended periods '
                                                                               'of high relative humidity '
                                                                               '(>90%) and warm temperatures '
                                                                               '(24°C to 32°C). Continuous '
                                                                               'corn cropping and no-till '
                                                                               'practices significantly '
                                                                               'increase inoculum.',
                                                      'spread_and_transmission': 'Windblown and '
                                                                                 'rain-splashed conidia are '
                                                                                 'carried from ground '
                                                                                 'residue to lower leaves. '
                                                                                 'Secondary spore cycles '
                                                                                 'move rapidly up the canopy '
                                                                                 'during overcast, humid, '
                                                                                 'foggy weather.',
                                                      'cultural_management': [   'Incorporate crop residues '
                                                                                 'through deep tillage where '
                                                                                 'soil conservation '
                                                                                 'practices permit.',
                                                                                 'Rotate fields away from '
                                                                                 'corn to non-host crops '
                                                                                 '(soybean, sorghum, pulses) '
                                                                                 'for at least 1-2 years.',
                                                                                 'Ensure recommended '
                                                                                 'planting densities (60 x '
                                                                                 '20 cm) to facilitate '
                                                                                 'canopy air circulation.',
                                                                                 'Avoid planting continuous '
                                                                                 'maize in low-lying river '
                                                                                 'bottom fields prone to '
                                                                                 'heavy morning fog.'],
                                                      'organic_biological_methods': [   'Apply certified '
                                                                                        'bio-antagonist '
                                                                                        'foliar sprays of '
                                                                                        'Bacillus '
                                                                                        'amyloliquefaciens '
                                                                                        'or Trichoderma '
                                                                                        'harzianum.',
                                                                                        'Apply botanical '
                                                                                        'sprays of 5% neem '
                                                                                        'seed kernel extract '
                                                                                        '(NSKE) during early '
                                                                                        'vegetative stages.'],
                                                      'preventative_measures': [   'Select certified maize '
                                                                                   'hybrids with high '
                                                                                   'tolerance or genetic '
                                                                                   'resistance to Gray Leaf '
                                                                                   'Spot.',
                                                                                   'Apply balanced '
                                                                                   'fertilizer according to '
                                                                                   'soil test; avoid '
                                                                                   'excessive nitrogen and '
                                                                                   'maintain adequate '
                                                                                   'potassium.',
                                                                                   'Scout lower leaves '
                                                                                   'weekly starting at the '
                                                                                   'V8 growth stage.'],
                                                      'expert_consultation_guidance': 'If rectangular '
                                                                                      'lesions reach the ear '
                                                                                      'leaf or two leaves '
                                                                                      'below the ear before '
                                                                                      'tasseling (VT/R1 '
                                                                                      'stage), consult your '
                                                                                      'district agriculture '
                                                                                      'extension officer or '
                                                                                      'ICAR-IIMR / UAS '
                                                                                      'Dharwad KVK for '
                                                                                      'economic threshold '
                                                                                      'assessment.',
                                                      'source_institution': 'ICAR-IIMR (Indian Institute of '
                                                                            'Maize Research) & Purdue '
                                                                            'University Extension',
                                                      'source_title': 'Gray Leaf Spot of Corn: Disease '
                                                                      'Progression, Yield Impact, and '
                                                                      'Integrated Management',
                                                      'source_url': 'https://iimr.icar.gov.in/ & '
                                                                    'https://extension.purdue.edu/extmedia/bp/bp-056-w.pdf',
                                                      'date_accessed': '2026-11-16',
                                                      'verified_status': 'verified'},
    'Corn___Common_rust': {   'crop': 'Corn',
                              'disease': 'Common Rust',
                              'pathogen': 'Puccinia sorghi (Basidiomycete fungus)',
                              'symptoms': [   'Small, golden-brown to cinnamon-brown powdery pustules '
                                              '(uredinia) scattered across both leaf surfaces.',
                                              'Pustules rupture the leaf epidermis, revealing massed powdery '
                                              'reddish-brown spores.',
                                              'Pustules can coalesce into large bands causing chlorosis, '
                                              'leaf shredding, and premature drying.',
                                              'Late in the season, pustules turn brownish-black as dark '
                                              'overwintering teliospores form.'],
                              'causes_and_conditions': 'Urediniospores are blown into production areas '
                                                       'annually on prevailing winds from warmer southern '
                                                       'regions. Favored by cool to moderate temperatures '
                                                       '(16°C to 24°C) with high relative humidity (>95%) '
                                                       'and heavy night dews. High temperatures (>30°C) '
                                                       'suppress disease development.',
                              'spread_and_transmission': 'Airborne urediniospores travel hundreds of '
                                                         'kilometers on wind currents. Spore germination and '
                                                         'leaf infection require 6-8 hours of continuous '
                                                         'free moisture on leaf foliage.',
                              'cultural_management': [   'Plant maize early in the season to allow crops to '
                                                         'mature before peak airborne spore flights arrive.',
                                                         'Avoid late plantings in high-altitude or cooler '
                                                         'valley regions where rust epidemics thrive.',
                                                         'Maintain weed-free field boundaries to eliminate '
                                                         'alternate weed hosts and improve field airflow.'],
                              'organic_biological_methods': [   'Apply certified wettable sulfur or '
                                                                'bio-approved copper soap formulations upon '
                                                                'earliest detection of pustules.',
                                                                'Deploy biological foliar sprays of Bacillus '
                                                                'subtilis to compete with germinating '
                                                                'urediniospores.'],
                              'preventative_measures': [   'Plant maize hybrids carrying specific Rp '
                                                           'resistance genes or strong general adult-plant '
                                                           'resistance.',
                                                           'Ensure balanced fertilization; avoid excess '
                                                           'nitrogen that produces overly succulent, '
                                                           'susceptible leaf tissues.',
                                                           'Scout lower and middle leaves weekly starting 4 '
                                                           'weeks after crop emergence.'],
                              'expert_consultation_guidance': 'If rust pustules cover more than 5% of leaf '
                                                              'area on leaves at or above the ear level '
                                                              'before the soft dough stage (R2), contact '
                                                              'your local KVK or agricultural extension '
                                                              'officer for disease intensity indexing.',
                              'source_institution': 'ICAR-IIMR & University of Minnesota Extension',
                              'source_title': 'Common Rust in Field Corn and Sweet Corn: Biology and '
                                              'Management',
                              'source_url': 'https://iimr.icar.gov.in/ & '
                                            'https://extension.umn.edu/corn-pest-management/common-rust-corn',
                              'date_accessed': '2026-11-16',
                              'verified_status': 'verified'},
    'Corn___Northern_Leaf_Blight': {   'crop': 'Corn',
                                       'disease': 'Northern Leaf Blight (Turcicum Leaf Blight)',
                                       'pathogen': 'Exserohilum turcicum (syn. Helminthosporium turcicum) '
                                                   '(Fungus)',
                                       'symptoms': [   'Long, elliptical, cigar-shaped grayish-green to tan '
                                                       'lesions (2.5 to 15 cm long) on leaves.',
                                                       'Lesions develop dark olive-black concentric zoning '
                                                       'of fungal sporulation during wet periods.',
                                                       'Lesions coalesce, blighting entire leaf blades and '
                                                       'giving foliage a burned or frost-damaged appearance.',
                                                       'Premature death of leaves reduces photosynthate '
                                                       'transfer to ears, leading to chaffy, underdeveloped '
                                                       'grain.'],
                                       'causes_and_conditions': 'The fungus overwinters as chlamydospores in '
                                                                'infected corn crop debris left on the soil '
                                                                'surface. Favored by moderate temperatures '
                                                                '(18°C to 27°C) accompanied by heavy dews, '
                                                                'frequent rain showers, and overcast days.',
                                       'spread_and_transmission': 'Spores are windblown and rain-splashed '
                                                                  'from residue onto lower leaves. Secondary '
                                                                  'spores move upward into the middle and '
                                                                  'upper canopy during warm, wet periods.',
                                       'cultural_management': [   'Incorporate corn residues deep into the '
                                                                  'soil through moldboard plowing after '
                                                                  'harvest.',
                                                                  'Rotate fields with non-grass crops '
                                                                  '(soybean, cotton, sunflower, pulses) for '
                                                                  'at least two consecutive seasons.',
                                                                  'Maintain optimal row spacing to '
                                                                  'facilitate canopy drying; avoid '
                                                                  'excessively dense seed rates.'],
                                       'organic_biological_methods': [   'Perform seed treatment with '
                                                                         'Trichoderma harzianum (10 g/kg '
                                                                         'seed) before sowing.',
                                                                         'Apply foliar sprays of Trichoderma '
                                                                         'or Pseudomonas fluorescens at 30 '
                                                                         'and 45 days after sowing.',
                                                                         'Spray botanical neem kernel '
                                                                         'extract (5%) at early vegetative '
                                                                         'whorl stage.'],
                                       'preventative_measures': [   'Plant resistant maize hybrids '
                                                                    'possessing Ht resistance genes (e.g. '
                                                                    'NAC-6004, Nithyashree).',
                                                                    'Maintain balanced soil fertility with '
                                                                    'recommended potash application to '
                                                                    'strengthen leaf cell walls.',
                                                                    'Avoid low-lying fields subject to '
                                                                    'persistent morning fog.'],
                                       'expert_consultation_guidance': 'If cigar-shaped lesions appear on '
                                                                       'leaves at or above the ear leaf '
                                                                       'within 2 weeks after silking, '
                                                                       'consult your district KVK or state '
                                                                       'maize specialist immediately to '
                                                                       'prevent severe yield loss.',
                                       'source_institution': 'ICAR-IIMR & UAS Dharwad Maize Research Station',
                                       'source_title': 'Turcicum Leaf Blight / Northern Corn Leaf Blight '
                                                       'Management in India',
                                       'source_url': 'https://iimr.icar.gov.in/diseases-of-maize/ & '
                                                     'https://uasd.edu/',
                                       'date_accessed': '2026-11-16',
                                       'verified_status': 'verified'},
    'Corn___healthy': {   'crop': 'Corn',
                          'disease': 'Healthy Plant',
                          'pathogen': 'None (Disease-free)',
                          'symptoms': [   'Broad, arching linear leaves of uniform deep-green coloration '
                                          'with distinct, prominent midribs.',
                                          'Stout, thick stalks with sturdy aerial brace roots anchoring the '
                                          'plant firmly in the soil.',
                                          'Robust tassel emergence shedding golden pollen; clean, moist, '
                                          'silky ears developing at mid-stalk.',
                                          'Complete absence of necrotic spots, cigar-shaped lesions, rust '
                                          'pustules, or foliar striping.'],
                          'causes_and_conditions': 'Thrives in warm, fertile, well-drained loamy soils (pH '
                                                   '5.8-7.2), warm soil temperatures (>15°C at planting), '
                                                   'full sunlight, balanced NPK fertilization, and adequate '
                                                   'moisture during critical vegetative and silking stages.',
                          'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                     'pathogen transmission.',
                          'cultural_management': [   'Maintain optimal planting geometry (60 cm row-to-row, '
                                                     '20 cm plant-to-plant).',
                                                     'Perform inter-cultivation or hoeing at 20 and 40 days '
                                                     'after sowing to control weeds and aerate soil.',
                                                     'Provide furrow irrigation at critical stages: '
                                                     'knee-high, tasseling, silking, and grain filling.',
                                                     'Earth up soil around plant bases at 30 days after '
                                                     'sowing to strengthen support and cover brace roots.'],
                          'organic_biological_methods': [   'Apply well-rotted farmyard manure (10-12 '
                                                            'tonnes/ha) during final land preparation.',
                                                            'Inoculate seeds with Azospirillum and Phosphate '
                                                            'Solubilizing Bacteria (PSB) bio-fertilizers.',
                                                            'Apply neem cake (250 kg/ha) in furrows at '
                                                            'planting to repel soil pests and enhance '
                                                            'nitrogen efficiency.'],
                          'preventative_measures': [   'Scout field borders weekly for fall armyworm egg '
                                                       'masses and foliar leaf spots.',
                                                       'Install pheromone traps (5/acre) to monitor fall '
                                                       'armyworm moth activity.',
                                                       'Keep field borders clean of wild grasses that serve '
                                                       'as alternative virus and insect reservoirs.'],
                          'expert_consultation_guidance': 'None needed for healthy maize crops. Consult your '
                                                          'local KVK for soil fertility testing and nutrient '
                                                          'deficiency diagnostic confirmation.',
                          'source_institution': 'ICAR-IIMR & University of Agricultural Sciences (UAS) '
                                                'Bangalore',
                          'source_title': 'Package of Practices for Maize Cultivation in South India',
                          'source_url': 'https://iimr.icar.gov.in/ & https://uasbangalore.edu.in/',
                          'date_accessed': '2026-11-16',
                          'verified_status': 'verified'},
    'Grape___Black_rot': {   'crop': 'Grape',
                             'disease': 'Black Rot',
                             'pathogen': 'Guignardia bidwellii (syn. Phyllosticta ampelicida) (Fungus)',
                             'symptoms': [   'Small, circular reddish-brown leaf spots with dark margins '
                                             'containing a ring of tiny black fruiting bodies (pycnidia).',
                                             'Young shoot lesions are elongated, sunken, purple-to-black '
                                             'cankers.',
                                             'Berries develop soft, light-brown sunken spots that enlarge '
                                             'rapidly and rot the entire fruit.',
                                             'Infected berries shrivel, wrinkle, and transform into hard, '
                                             'bluish-black mummies that cling to clusters.'],
                             'causes_and_conditions': 'The fungus overwinters in mummified berries on the '
                                                      'trellis or vineyard floor, and in cane cankers. '
                                                      'Ascospores and conidia release in spring during rain '
                                                      'periods. Favored by warm, humid weather (21°C to '
                                                      '32°C) with 6 to 24 hours of continuous leaf wetness. '
                                                      'Berries are most susceptible from bloom until 4-6 '
                                                      'weeks later.',
                             'spread_and_transmission': 'Ascospores are wind-dispersed from overwintered '
                                                        'mummies; conidia are splashed by rain onto '
                                                        'expanding leaves and fruit. Dense, unpruned '
                                                        'canopies trap humidity and dramatically accelerate '
                                                        'cluster infections.',
                             'cultural_management': [   'Collect and destroy all mummified berries from '
                                                        'vines and the vineyard floor during dormant winter '
                                                        'pruning.',
                                                        'Prune vines systematically to an open canopy '
                                                        'architecture to maximize sunlight and airflow '
                                                        'across clusters.',
                                                        'Remove sucker shoots and perform canopy shoot '
                                                        'positioning to keep grape bunches separated and '
                                                        'well-aerated.',
                                                        'Maintain weed-free strips under vine rows to reduce '
                                                        'ground humidity.'],
                             'organic_biological_methods': [   'Apply certified copper-based bio-fungicides '
                                                               '(copper hydroxide or Bordeaux mixture) from '
                                                               'bud break through veraison.',
                                                               'Deploy biological foliar sprays of Bacillus '
                                                               'subtilis or Trichoderma harzianum prior to '
                                                               'anticipated rain events.',
                                                               'Apply bio-approved wettable sulfur sprays '
                                                               'during early vegetative shoot development.'],
                             'preventative_measures': [   'Plant grape cultivars with lower susceptibility '
                                                          'to black rot.',
                                                          'Position shoots evenly along trellis wires to '
                                                          'prevent cluster shading.',
                                                          'Maintain strict vineyard floor sanitation and '
                                                          'destroy wild grapevines within 500 meters of the '
                                                          'vineyard.'],
                             'expert_consultation_guidance': 'If black rot lesions appear on more than 2% of '
                                                             'flower or young fruit clusters, contact your '
                                                             'district horticulture officer or ICAR-NRCG '
                                                             'Pune extension clinic immediately.',
                             'source_institution': 'ICAR-NRCG (National Research Centre for Grapes, Pune) & '
                                                   'Cornell Extension',
                             'source_title': 'Grape Black Rot Disease Biology and IPM Canopy Management',
                             'source_url': 'https://nrcgrapes.icar.gov.in/ & '
                                           'https://ecommons.cornell.edu/handle/1813/43098',
                             'date_accessed': '2026-11-16',
                             'verified_status': 'verified'},
    'Grape___Esca_(Black_Measles)': {   'crop': 'Grape',
                                        'disease': 'Esca / Black Measles',
                                        'pathogen': 'Complex of vascular fungi (Phaeomoniella chlamydospora, '
                                                    'Phaeoacremonium minimum, Fomitiporia mediterranea)',
                                        'symptoms': [   "'Tiger-stripe' foliar pattern: interveinal "
                                                        'chlorosis and necrosis leaving narrow green bands '
                                                        'along primary veins.',
                                                        'Berries develop small, dark purplish or black spots '
                                                        "('measles') and may crack, shrivel, or drop.",
                                                        'Internal wood shows dark vascular streaking, black '
                                                        'gum-filled vessels, and central soft white spongy '
                                                        'rot.',
                                                        'Sudden apoplexy: rapid, dramatic wilting and total '
                                                        'collapse of entire vines during hot, dry summer '
                                                        'weather.'],
                                        'causes_and_conditions': 'Fungal spores enter through large pruning '
                                                                 'wounds during dormant and growing seasons. '
                                                                 'Pathogens remain latent inside wood for '
                                                                 'years; disease expression is triggered by '
                                                                 'thermal and water stress.',
                                        'spread_and_transmission': 'Airborne and rain-splashed fungal spores '
                                                                   'land on fresh pruning wounds; enters '
                                                                   'vascular vessels and slowly decays wood. '
                                                                   'Can also be transmitted through infected '
                                                                   'nursery propagation cuttings or '
                                                                   'rootstocks.',
                                        'cultural_management': [   'Delay annual pruning until late winter '
                                                                   'dormancy when vine bleeding and rapid '
                                                                   'wound healing reduce spore infection.',
                                                                   'Seal and paint all large pruning cuts '
                                                                   '(>2 cm diameter) immediately with '
                                                                   'certified wound sealants or pruning '
                                                                   'pastes.',
                                                                   'Cut out and burn diseased arms and '
                                                                   'cordons 15 cm below visible internal '
                                                                   'wood necrosis; remove dead vines.',
                                                                   'Prune healthy vines first; prune '
                                                                   'symptomatic vines last to prevent '
                                                                   'cross-contamination.'],
                                        'organic_biological_methods': [   'Apply Trichoderma atroviride or '
                                                                          'Trichoderma harzianum spore '
                                                                          'suspensions onto fresh pruning '
                                                                          'wounds within 24 hours of '
                                                                          'cutting.',
                                                                          'Drench root zones with '
                                                                          'mycorrhizal inoculants to '
                                                                          'alleviate drought and vascular '
                                                                          'stress.'],
                                        'preventative_measures': [   'Plant certified disease-free grafted '
                                                                     'grape rootstocks from inspected, '
                                                                     'certified nurseries.',
                                                                     'Avoid making pruning cuts flush with '
                                                                     'the trunk (leave a short branch collar '
                                                                     'stub).',
                                                                     'Disinfect pruning saws and shears with '
                                                                     '70% alcohol between vines.'],
                                        'expert_consultation_guidance': 'If mature grapevines exhibit sudden '
                                                                        'apoplexy or widespread tiger-stripe '
                                                                        'foliar symptoms, consult your local '
                                                                        'KVK or ICAR-NRCG grape specialist '
                                                                        'for trunk renewal surgery '
                                                                        'protocols.',
                                        'source_institution': 'ICAR-NRCG Pune & University of California IPM '
                                                              '(UC Davis)',
                                        'source_title': 'Grapevine Trunk Diseases: Esca and Black Measles '
                                                        'Diagnosis, Sanitation, and Prevention',
                                        'source_url': 'https://nrcgrapes.icar.gov.in/ & '
                                                      'https://ipm.ucanr.edu/agriculture/grape/esca-black-measles/',
                                        'date_accessed': '2026-11-16',
                                        'verified_status': 'verified'},
    'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': {   'crop': 'Grape',
                                                      'disease': 'Leaf Blight (Isariopsis / Phaeoisariopsis '
                                                                 'Leaf Spot)',
                                                      'pathogen': 'Pseudocercospora cladosporioides (syn. '
                                                                  'Phaeoisariopsis vitis) (Fungus)',
                                                      'symptoms': [   'Irregular, angular, reddish-brown to '
                                                                      'dark necrotic spots appearing on '
                                                                      'mature leaves, often bounded by small '
                                                                      'veins.',
                                                                      'Spots coalesce into large dead '
                                                                      'necrotic patches, causing leaf '
                                                                      'margins to curl, scorch, and dry up.',
                                                                      'Grayish to dark-brown velvety fungal '
                                                                      'coremia (spore bundles) develop on '
                                                                      'the lower leaf surface under humid '
                                                                      'conditions.',
                                                                      'Severe late-season blighting leads to '
                                                                      'premature defoliation, impairing cane '
                                                                      'maturity and winter bud hardiness.'],
                                                      'causes_and_conditions': 'Fungal stroma overwinters on '
                                                                               'fallen diseased leaves and '
                                                                               'dead canes. Favored by warm, '
                                                                               'humid weather (22°C to 28°C) '
                                                                               'with persistent fog, high '
                                                                               'relative humidity (>80%), or '
                                                                               'frequent rains. Very common '
                                                                               'in late summer and '
                                                                               'post-harvest periods.',
                                                      'spread_and_transmission': 'Conidia are disseminated '
                                                                                 'by wind currents and '
                                                                                 'splashing rain from fallen '
                                                                                 'floor leaves upward into '
                                                                                 'canopies. Dense, '
                                                                                 'unventilated bower or '
                                                                                 'Y-trellis canopies create '
                                                                                 'humid microclimates that '
                                                                                 'accelerate spread.',
                                                      'cultural_management': [   'Rake and deeply bury or '
                                                                                 'burn all fallen autumn '
                                                                                 'vineyard leaves to '
                                                                                 'eliminate overwintering '
                                                                                 'fungal stroma.',
                                                                                 'Perform post-harvest shoot '
                                                                                 'thinning and sucker '
                                                                                 'removal to open the canopy '
                                                                                 'for airflow.',
                                                                                 'Maintain clean ground '
                                                                                 'vegetation beneath the '
                                                                                 'trellis; avoid excessive '
                                                                                 'late-season nitrogen.'],
                                                      'organic_biological_methods': [   'Apply bio-approved '
                                                                                        'copper oxychloride '
                                                                                        'or copper hydroxide '
                                                                                        'sprays '
                                                                                        'post-harvest.',
                                                                                        'Deploy foliar '
                                                                                        'bio-antagonist '
                                                                                        'sprays of Bacillus '
                                                                                        'subtilis or '
                                                                                        'Trichoderma viride.',
                                                                                        'Spray botanical '
                                                                                        'neem kernel '
                                                                                        'extracts (5%) to '
                                                                                        'protect late-season '
                                                                                        'foliage.'],
                                                      'preventative_measures': [   'Optimize canopy training '
                                                                                   '(Y-trellis or bower '
                                                                                   'system with shoot '
                                                                                   'positioning) to '
                                                                                   'facilitate airflow.',
                                                                                   'Ensure balanced '
                                                                                   'post-harvest nutrition '
                                                                                   'and light irrigation to '
                                                                                   'maintain foliage health '
                                                                                   'until natural '
                                                                                   'leaf-drop.'],
                                                      'expert_consultation_guidance': 'If severe leaf blight '
                                                                                      'causes more than 25% '
                                                                                      'premature defoliation '
                                                                                      'before canes mature, '
                                                                                      'consult your district '
                                                                                      'horticulture officer '
                                                                                      'or ICAR-NRCG '
                                                                                      'extension specialist.',
                                                      'source_institution': 'ICAR-NRCG Pune & TNAU Agritech '
                                                                            'Portal',
                                                      'source_title': 'Integrated Disease Management of '
                                                                      'Grapes: Leaf Blight Guidelines',
                                                      'source_url': 'https://nrcgrapes.icar.gov.in/ & '
                                                                    'https://agritech.tnau.ac.in/',
                                                      'date_accessed': '2026-11-16',
                                                      'verified_status': 'verified'},
    'Grape___healthy': {   'crop': 'Grape',
                           'disease': 'Healthy Plant',
                           'pathogen': 'None (Disease-free)',
                           'symptoms': [   'Large, well-formed palmate lobed leaves of rich, vibrant green '
                                           'coloration with clean margins.',
                                           'Sturdy green cane growth with active tendrils; clean, smooth '
                                           'bark on cordons and trunks.',
                                           'Uniform, healthy grape clusters with firm berries and healthy '
                                           'bloom; absence of necrosis, spots, or powdery mildew.'],
                           'causes_and_conditions': 'Well-drained soil (sandy-loam to gravelly clay, pH '
                                                    '6.5-7.5), full sunlight, good canopy ventilation, and '
                                                    'regulated deficit drip irrigation tailored to '
                                                    'phenological stages.',
                           'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                      'pathogen transmission.',
                           'cultural_management': [   'Systematically prune vines during dormancy to an '
                                                      'optimal bud load tailored to vine vigor.',
                                                      'Perform shoot thinning, suckering, and leaf removal '
                                                      'around clusters after fruit set to maximize light and '
                                                      'airflow.',
                                                      'Apply drip irrigation under mulch; avoid moisture '
                                                      'fluctuations during berry ripening.',
                                                      'Girdle or thin bunches according to variety '
                                                      'specifications to ensure uniform bunch architecture.'],
                           'organic_biological_methods': [   'Apply well-cured farmyard manure (20 '
                                                             'tonnes/ha) and rock phosphate around root '
                                                             'zones during dormancy.',
                                                             'Foliar spray certified seaweed extracts or '
                                                             'bio-stimulants during active vegetative '
                                                             'flushes.'],
                           'preventative_measures': [   'Conduct weekly visual scouting of leaf undersides '
                                                        'and fruit clusters for early signs of powdery or '
                                                        'downy mildew.',
                                                        'Maintain calibrated canopy airflow through timely '
                                                        'summer shoot positioning.',
                                                        'Disinfect pruning shears with 70% alcohol during '
                                                        'all vineyard canopy work.'],
                           'expert_consultation_guidance': 'None needed for healthy grapevines. Submit '
                                                           'petiole samples at bloom stage to your district '
                                                           'KVK or ICAR-NRCG analytical lab for nutritional '
                                                           'profiling.',
                           'source_institution': 'ICAR-NRCG Pune & UAS Dharwad',
                           'source_title': 'Good Agricultural Practices for Table and Wine Grape Vineyards '
                                           'in India',
                           'source_url': 'https://nrcgrapes.icar.gov.in/',
                           'date_accessed': '2026-11-16',
                           'verified_status': 'verified'},
    'Orange___Haunglongbing_(Citrus_greening)': {   'crop': 'Orange',
                                                    'disease': 'Huanglongbing (Citrus Greening)',
                                                    'pathogen': 'Candidatus Liberibacter asiaticus '
                                                                '(Fastidious phloem-limited bacterium)',
                                                    'symptoms': [   'Asymmetric blotchy mottle chlorosis on '
                                                                    'leaves (patterns do not match across '
                                                                    'midrib, distinguishing from zinc '
                                                                    'deficiency).',
                                                                    'Yellowing of individual shoots or '
                                                                    "branches ('yellow dragon' shoots) "
                                                                    'standing out against a green canopy.',
                                                                    'Leaves become small, upright, thick, '
                                                                    'and leathery with raised corky veins.',
                                                                    'Fruit is small, lopsided, poorly '
                                                                    'colored (remains green at stylar end), '
                                                                    'with aborted dark seeds and a '
                                                                    'sour/bitter taste.',
                                                                    'Progressive twig dieback, root '
                                                                    'starvation, and tree decline over 2-5 '
                                                                    'years.'],
                                                    'causes_and_conditions': 'Systemic phloem bacterial '
                                                                             'infection transmitted '
                                                                             'primarily by the Asian citrus '
                                                                             'psyllid (Diaphorina citri). '
                                                                             'Thrives across tropical and '
                                                                             'subtropical citrus belts. '
                                                                             'Disease symptoms manifest 6 to '
                                                                             '18 months after psyllid '
                                                                             'transmission.',
                                                    'spread_and_transmission': 'Vectored from tree to tree '
                                                                               'by adult and nymphal citrus '
                                                                               'psyllids feeding on young '
                                                                               'tender flush shoots. '
                                                                               'Disseminated long-distance '
                                                                               'through infected nursery '
                                                                               'budwood, rootstocks, and '
                                                                               'vegetative propagation.',
                                                    'cultural_management': [   'Establish citrus orchards '
                                                                               'exclusively using certified '
                                                                               'disease-free, '
                                                                               'insect-screenhouse '
                                                                               'propagated budwood.',
                                                                               'Immediately rogue and '
                                                                               'completely uproot severely '
                                                                               'symptomatic, declining trees '
                                                                               'to eliminate field inoculum '
                                                                               'reservoirs.',
                                                                               'Prune out and burn '
                                                                               'symptomatic yellow branches '
                                                                               'in early-stage detections.',
                                                                               'Maintain balanced soil '
                                                                               'nutrition with foliar '
                                                                               'micronutrient sprays (zinc, '
                                                                               'manganese, iron) to support '
                                                                               'tree vigor.'],
                                                    'organic_biological_methods': [   'Conserve and augment '
                                                                                      'biological control '
                                                                                      'agents: release the '
                                                                                      'parasitic wasp '
                                                                                      'Tamarixia radiata '
                                                                                      'against psyllid '
                                                                                      'nymphs.',
                                                                                      'Apply horticultural '
                                                                                      'mineral oils or '
                                                                                      'cold-pressed neem '
                                                                                      'seed oil (1%) at 7-10 '
                                                                                      'day intervals during '
                                                                                      'vegetative flushes to '
                                                                                      'deter psyllids.',
                                                                                      'Spray '
                                                                                      'entomopathogenic '
                                                                                      'fungi such as '
                                                                                      'Beauveria bassiana or '
                                                                                      'Isaria fumosorosea to '
                                                                                      'control psyllid '
                                                                                      'vectors.'],
                                                    'preventative_measures': [   'Enforce strict nursery '
                                                                                 'quarantine on all incoming '
                                                                                 'citrus saplings.',
                                                                                 'Install yellow sticky '
                                                                                 'traps (10-15 traps/ha) '
                                                                                 'along orchard borders to '
                                                                                 'monitor psyllid '
                                                                                 'populations.',
                                                                                 'Eliminate alternate host '
                                                                                 'plants (especially Murraya '
                                                                                 'paniculata / orange '
                                                                                 'jasmine) within 1 km of '
                                                                                 'the orchard.'],
                                                    'expert_consultation_guidance': 'Huanglongbing is a '
                                                                                    'regulated high-threat '
                                                                                    'quarantine disease. '
                                                                                    'Immediately notify your '
                                                                                    'district horticulture '
                                                                                    'officer, ICAR-CCRI '
                                                                                    'Nagpur, or local KVK '
                                                                                    'upon suspected blotchy '
                                                                                    'mottle detection for '
                                                                                    'official PCR laboratory '
                                                                                    'confirmation.',
                                                    'source_institution': 'ICAR-CCRI (Central Citrus '
                                                                          'Research Institute, Nagpur) & '
                                                                          'USDA-ARS',
                                                    'source_title': 'Citrus Greening (Huanglongbing): Vector '
                                                                    'Management, Diagnostics, and Orchard '
                                                                    'Biosecurity',
                                                    'source_url': 'https://ccri.icar.gov.in/ & '
                                                                  'https://www.ars.usda.gov/citrusgreening/',
                                                    'date_accessed': '2026-11-16',
                                                    'verified_status': 'verified'},
    'Peach___Bacterial_spot': {   'crop': 'Peach',
                                  'disease': 'Bacterial Spot',
                                  'pathogen': 'Xanthomonas arboricola pv. pruni (Bacterium)',
                                  'symptoms': [   'Small, water-soaked, angular grayish spots on leaf '
                                                  'undersides, becoming purplish-brown to black.',
                                                  'Dead centers of leaf spots drop out, producing a distinct '
                                                  "'shot-hole' or ragged appearance.",
                                                  'Heavily infected leaves turn yellow and drop prematurely, '
                                                  'causing severe summer defoliation.',
                                                  'Fruit develops small, circular olive-brown spots that '
                                                  'become pitted, deep, cracked craters exuding gum.'],
                                  'causes_and_conditions': 'The bacterium overwinters in twig cankers formed '
                                                           'the previous season and inside dormant terminal '
                                                           'bud scales. Favored by warm, humid weather (21°C '
                                                           'to 28°C) accompanied by frequent rains, high '
                                                           'humidity, dew, and blowing sand in sandy soils.',
                                  'spread_and_transmission': 'Disseminated by windblown rain and sprinkler '
                                                             'splash from twig cankers to opening buds and '
                                                             'young leaves. Enters through stomata and '
                                                             'wind-abrasion wounds.',
                                  'cultural_management': [   'Plant orchards in well-drained loamy soils; '
                                                             'avoid planting in light sandy soils prone to '
                                                             'blowing sand abrasion.',
                                                             'Establish windbreaks (pine or poplar rows) '
                                                             'around orchard perimeters to reduce wind speed '
                                                             'and sand abrasion.',
                                                             'Prune out dead, damaged, and cankered twigs '
                                                             'during dormant winter pruning.',
                                                             'Avoid pruning or working in orchards when tree '
                                                             'canopies are wet.'],
                                  'organic_biological_methods': [   'Apply certified dormant and '
                                                                    'post-harvest copper sprays (copper '
                                                                    'hydroxide or copper oxychloride).',
                                                                    'Deploy biological foliar sprays of '
                                                                    'Bacillus subtilis or Pseudomonas '
                                                                    'fluorescens during bloom and petal '
                                                                    'fall.',
                                                                    'Apply bio-formulated foliar '
                                                                    'oxytetracycline only if permitted by '
                                                                    'local organic certification boards.'],
                                  'preventative_measures': [   'Plant resistant peach cultivars (e.g. Belle '
                                                               'of Georgia, Clayton, Candor, Harbrite).',
                                                               'Maintain balanced tree nutrition; avoid '
                                                               'excessive nitrogen that stimulates overly '
                                                               'succulent, susceptible shoots.',
                                                               'Sanitize pruning shears with 70% alcohol '
                                                               'between trees.'],
                                  'expert_consultation_guidance': 'If shot-hole defoliation reaches more '
                                                                  'than 15% of lower canopy shoots during '
                                                                  'fruit sizing, consult your district '
                                                                  'horticulture officer or KVK extension '
                                                                  'specialist for district-approved '
                                                                  'bactericide schedules.',
                                  'source_institution': 'ICAR-CITH Srinagar & Clemson University Cooperative '
                                                        'Extension',
                                  'source_title': 'Peach Bacterial Spot Management: Cultural and Biological '
                                                  'Practices',
                                  'source_url': 'https://cith.icar.gov.in/ & '
                                                'https://hgic.clemson.edu/factsheet/peach-diseases/',
                                  'date_accessed': '2026-11-16',
                                  'verified_status': 'verified'},
    'Peach___healthy': {   'crop': 'Peach',
                           'disease': 'Healthy Plant',
                           'pathogen': 'None (Disease-free)',
                           'symptoms': [   'Slender, lanceolate leaves of glossy, deep-green coloration with '
                                           'finely serrated margins.',
                                           'Clean, smooth bark on scaffold limbs free from cankers, gumming, '
                                           'or bark-splitting.',
                                           'Vigorous annual terminal extension growth (30-45 cm); healthy '
                                           'pink blossom and fruit set.',
                                           'Smooth, well-formed fruitlets free from shot-hole craters, gum '
                                           'exudation, or brown rot.'],
                           'causes_and_conditions': 'Well-drained sandy-loam soil with pH 6.0-6.8, full sun '
                                                    'exposure (8 hours daily), adequate chilling hours '
                                                    '(cultivar dependent), uniform soil moisture, and low '
                                                    'spring humidity.',
                           'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                      'pathogen transmission.',
                           'cultural_management': [   'Perform annual open-center (vase) canopy pruning '
                                                      'during late winter dormancy to maximize interior '
                                                      'sunlight.',
                                                      'Thin young fruit to 15-20 cm spacing along limbs when '
                                                      'fruitlets are dime-sized to enhance fruit size and '
                                                      'vigor.',
                                                      'Maintain clean organic mulch (wood chips or straw) '
                                                      'around tree basins to conserve moisture and suppress '
                                                      'weeds.',
                                                      'Irrigate regularly via drip lines; avoid water stress '
                                                      'during pit hardening and final fruit swell.'],
                           'organic_biological_methods': [   'Apply well-rotted cattle manure or compost (20 '
                                                             'kg/tree) in late autumn in the root drip zone.',
                                                             'Apply organic zinc and boron foliar sprays '
                                                             'post-harvest to promote flower bud hardiness '
                                                             'and fruit set.',
                                                             'Incorporate Trichoderma bio-antagonist into '
                                                             'tree basins to protect root health.'],
                           'preventative_measures': [   'Conduct weekly visual canopy inspections for early '
                                                        'signs of leaf curl (Taphrina) or peach tree borer '
                                                        'activity.',
                                                        'Paint lower trunks with white latex paint in autumn '
                                                        'to prevent winter sunscald cracking.',
                                                        'Disinfect pruning tools with 70% alcohol between '
                                                        'trees.'],
                           'expert_consultation_guidance': 'None required for healthy peach trees. Consult '
                                                           'your local KVK for routine leaf tissue sampling '
                                                           'and annual orchard nutritional diagnostics.',
                           'source_institution': 'ICAR-CITH Srinagar & University of Georgia Extension',
                           'source_title': 'Peach Orchard Management and Production Guide',
                           'source_url': 'https://cith.icar.gov.in/ & '
                                         'https://extension.uga.edu/publications/detail.html?number=B1381',
                           'date_accessed': '2026-11-16',
                           'verified_status': 'verified'},
    'Pepper,_bell___Bacterial_spot': {   'crop': 'Pepper, bell',
                                         'disease': 'Bacterial Spot',
                                         'pathogen': 'Xanthomonas euvesicatoria (syn. Xanthomonas campestris '
                                                     'pv. vesicatoria) (Bacterium)',
                                         'symptoms': [   'Small, irregular, water-soaked dark green spots on '
                                                         'leaf undersides that enlarge into circular '
                                                         'brownish lesions with dark borders.',
                                                         'Lesion centers dry up and may drop out, creating a '
                                                         'shot-hole appearance.',
                                                         'Leaves turn yellow and drop prematurely, severely '
                                                         'defoliating plants and exposing fruit to sunscald.',
                                                         'Fruit develops small, blister-like rough scabby '
                                                         'brown spots that crack and open paths to secondary '
                                                         'rot.'],
                                         'causes_and_conditions': 'Bacteria survive on and in seeds, on '
                                                                  'infected crop residue, and on solanaceous '
                                                                  'weed hosts (black nightshade). Favored by '
                                                                  'warm temperatures (24°C to 30°C) with '
                                                                  'persistent high relative humidity, heavy '
                                                                  'rains, or overhead sprinkler watering.',
                                         'spread_and_transmission': 'Disseminated rapidly by splashing water '
                                                                    'droplets from rain or overhead '
                                                                    'irrigation, workers handling wet '
                                                                    'foliage, and contaminated equipment. '
                                                                    'Bacteria enter through stomata, '
                                                                    'hydathodes, or mechanical wounds.',
                                         'cultural_management': [   'Strictly avoid overhead irrigation; '
                                                                    'water plants at the base using drip '
                                                                    'lines.',
                                                                    'Do not enter, cultivate, or harvest '
                                                                    'pepper fields when foliage is wet with '
                                                                    'rain or dew.',
                                                                    'Immediately bury or deep-plow crop '
                                                                    'residues after final harvest to '
                                                                    'accelerate bacterial breakdown.',
                                                                    'Eradicate nightshade and solanaceous '
                                                                    'weeds around field borders.'],
                                         'organic_biological_methods': [   'Treat seeds with hot water (50°C '
                                                                           'for 25 minutes) before sowing to '
                                                                           'eliminate seedborne bacterial '
                                                                           'contamination.',
                                                                           'Apply certified copper octanoate '
                                                                           'or copper hydroxide combined '
                                                                           'with biological Bacillus '
                                                                           'amyloliquefaciens foliar sprays.',
                                                                           'Deploy foliar bio-antagonist '
                                                                           'sprays of Pseudomonas '
                                                                           'fluorescens at 10-day '
                                                                           'intervals.'],
                                         'preventative_measures': [   'Use certified pathogen-free seeds and '
                                                                      'inspected nursery transplants.',
                                                                      'Select resistant bell pepper '
                                                                      'cultivars carrying Bs resistance '
                                                                      'genes.',
                                                                      'Practice 2 to 3-year crop rotation '
                                                                      'with non-solanaceous crops (maize, '
                                                                      'beans, sorghum, crucifers).'],
                                         'expert_consultation_guidance': 'If bacterial spot lesions appear '
                                                                         'on seedling beds or cause more '
                                                                         'than 10% defoliation in early '
                                                                         'flowering, contact your local KVK '
                                                                         'or ICAR-IIHR vegetable extension '
                                                                         'officer.',
                                         'source_institution': 'ICAR-IIHR (Indian Institute of Horticultural '
                                                               'Research, Bengaluru) & University of Florida '
                                                               'IFAS',
                                         'source_title': 'Integrated Management of Bacterial Spot on Bell '
                                                         'Pepper (Capsicum annuum)',
                                         'source_url': 'https://www.iihr.res.in/ & '
                                                       'https://edis.ifas.ufl.edu/publication/VH052',
                                         'date_accessed': '2026-11-16',
                                         'verified_status': 'verified'},
    'Pepper,_bell___healthy': {   'crop': 'Pepper, bell',
                                  'disease': 'Healthy Plant',
                                  'pathogen': 'None (Disease-free)',
                                  'symptoms': [   'Glossy, dark green, elliptic to ovate leaves with smooth '
                                                  'intact margins.',
                                                  'Sturdy, upright herbaceous stems with strong branching '
                                                  'architecture.',
                                                  'Uniform flower buds and firm, unblemished glossy fruit; '
                                                  'absence of chlorosis, mosaic, or leaf drop.'],
                                  'causes_and_conditions': 'Well-drained loamy soil rich in organic matter '
                                                           '(pH 6.0-6.8), warm temperatures (21°C to 29°C), '
                                                           'consistent moisture via drip fertigation, and '
                                                           'moderate relative humidity.',
                                  'spread_and_transmission': 'Not applicable. Plant is healthy with no '
                                                             'active pathogen transmission.',
                                  'cultural_management': [   'Stake plants or use trellis netting in '
                                                             'polyhouses to support heavy fruit loads and '
                                                             'prevent lodging.',
                                                             'Apply silver-black plastic mulch or clean '
                                                             'straw over raised beds to maintain root '
                                                             'moisture and suppress weeds.',
                                                             'Maintain uniform drip fertigation; avoid water '
                                                             'stress followed by heavy flooding to prevent '
                                                             'blossom end rot.'],
                                  'organic_biological_methods': [   'Incorporate vermicompost (5 tonnes/ha) '
                                                                    'and neem cake (250 kg/ha) into planting '
                                                                    'beds.',
                                                                    'Drench root zones with Trichoderma '
                                                                    'harzianum and Pseudomonas fluorescens '
                                                                    'at transplanting.',
                                                                    'Foliar spray fermented cow urine-dung '
                                                                    'slurry (Jeevamrutha) every 15 days to '
                                                                    'promote vegetative vigor.'],
                                  'preventative_measures': [   'Scout leaf undersides weekly for thrips, '
                                                               'aphids, and mites using a 10x hand lens.',
                                                               'Install blue sticky traps for thrips and '
                                                               'yellow sticky traps for whiteflies (10-12 '
                                                               'traps/acre).',
                                                               'Maintain weed-free field borders to prevent '
                                                               'viral vector buildup.'],
                                  'expert_consultation_guidance': 'None needed for healthy bell pepper '
                                                                  'crops. Consult your local KVK for soil '
                                                                  'fertility testing and polyhouse '
                                                                  'fertigation schedule optimization.',
                                  'source_institution': 'ICAR-IIHR Bengaluru & UAS Bangalore',
                                  'source_title': 'Package of Practices for Capsicum Cultivation in Open '
                                                  'Field and Polyhouse',
                                  'source_url': 'https://www.iihr.res.in/ & https://uasbangalore.edu.in/',
                                  'date_accessed': '2026-11-16',
                                  'verified_status': 'verified'},
    'Potato___Early_blight': {   'crop': 'Potato',
                                 'disease': 'Early Blight',
                                 'pathogen': 'Alternaria solani (Fungus)',
                                 'symptoms': [   'Small, dark brown to black spots appearing on older lower '
                                                 'leaves, developing into classic concentric target-like '
                                                 'rings.',
                                                 'Yellow chlorotic halos surround lesions as fungal toxins '
                                                 'diffuse into leaf tissue.',
                                                 'Infected foliage dries up, turns brown, and drops; severe '
                                                 'defoliation reduces tuber yield.',
                                                 'Tubers develop dark, sunken, irregular circular lesions '
                                                 'with raised purplish margins and dry corky rot beneath.'],
                                 'causes_and_conditions': 'Fungal conidia overwinter in infected crop '
                                                          'debris, solanaceous weeds, and cull piles. '
                                                          'Favored by alternating periods of wet and dry '
                                                          'weather, temperatures between 24°C and 29°C, and '
                                                          'plants under nutritional, drought, or heavy '
                                                          'tuber-load stress.',
                                 'spread_and_transmission': 'Conidia are dislodged by wind, splashing rain, '
                                                            'insects, and machinery, moving from lower '
                                                            'canopy leaves upward. Spores washed into the '
                                                            'soil by rain infect tubers through skin breaks '
                                                            'during harvest.',
                                 'cultural_management': [   'Prune and destroy infected lower foliage; '
                                                            'ensure balanced nitrogen and potassium '
                                                            'fertilization to prevent plant stress.',
                                                            'Water via drip or furrow irrigation to keep '
                                                            'foliage dry; avoid overhead sprinkler watering.',
                                                            'Hill up soil around rows to create a thick '
                                                            'protective barrier preventing spores from '
                                                            'washing down to tubers.',
                                                            'Kill potato vines (de-haulming) 10-14 days '
                                                            'before harvest to allow tuber skins to harden.'],
                                 'organic_biological_methods': [   'Apply certified Trichoderma viride or '
                                                                   'Bacillus subtilis to root zones and '
                                                                   'lower foliage.',
                                                                   'Spray cold-pressed neem seed oil (1%) or '
                                                                   'garlic extract as a protective foliar '
                                                                   'barrier.',
                                                                   'Apply bio-approved copper oxychloride '
                                                                   'sprays at early symptom onset.'],
                                 'preventative_measures': [   'Plant certified disease-free seed tubers from '
                                                              'inspected government sources.',
                                                              'Practice a 3-year crop rotation with '
                                                              'non-solanaceous crops (cereals, legumes, '
                                                              'corn).',
                                                              'Destroy all volunteer potato plants and cull '
                                                              'piles before the planting season.'],
                                 'expert_consultation_guidance': 'If target-ring lesions expand to the upper '
                                                                 'third of the potato canopy prior to tuber '
                                                                 'bulking, consult your district KVK or '
                                                                 'ICAR-CPRI extension officer for regional '
                                                                 'spray advisories.',
                                 'source_institution': 'ICAR-CPRI (Central Potato Research Institute, '
                                                       'Shimla) & UAS Dharwad',
                                 'source_title': 'Integrated Management of Early Blight of Potato in India',
                                 'source_url': 'https://cpri.icar.gov.in/',
                                 'date_accessed': '2026-11-16',
                                 'verified_status': 'verified'},
    'Potato___Late_blight': {   'crop': 'Potato',
                                'disease': 'Late Blight',
                                'pathogen': 'Phytophthora infestans (Oomycete)',
                                'symptoms': [   'Large, irregular water-soaked dark green to purplish-black '
                                                'lesions starting at leaf margins and tips.',
                                                'Delicate white cottony downy growth on leaf undersides '
                                                'under humid/foggy conditions.',
                                                'Rapid collapse, browning, and rotting of entire vines with '
                                                'a characteristic foul odor.',
                                                'Tubers show irregular, slightly sunken, purplish-brown '
                                                'surface lesions with a dry, granular brown rot inside.'],
                                'causes_and_conditions': 'Overwinters in infected seed tubers, cull piles, '
                                                         'and volunteer potato plants. Highly destructive '
                                                         'disease favored by cool, wet, foggy weather (10°C '
                                                         'to 20°C) with relative humidity >90% for more than '
                                                         '10-12 hours.',
                                'spread_and_transmission': 'Windborne sporangia can travel several '
                                                           'kilometers; zoospore release occurs in free '
                                                           'water on leaves. Rain washes sporangia into the '
                                                           'soil, infecting tubers directly.',
                                'cultural_management': [   'Destroy all potato cull piles and volunteer '
                                                           'plants before the planting season.',
                                                           'Hill up soil well along rows to create a thick '
                                                           'barrier preventing zoospores from washing down '
                                                           'onto tubers.',
                                                           'De-haulm potato vines 10-14 days before harvest '
                                                           'to prevent tuber contamination during lifting.',
                                                           'Harvest only in dry weather and discard all '
                                                           'blighted tubers before storage.'],
                                'organic_biological_methods': [   'Apply preventive bio-approved copper '
                                                                  'oxychloride or Bordeaux mixture prior to '
                                                                  'the onset of cool humid weather.',
                                                                  'Apply Trichoderma harzianum soil '
                                                                  'applications at planting to suppress '
                                                                  'soil-borne inoculum.'],
                                'preventative_measures': [   'Plant certified late blight-tolerant/resistant '
                                                             'cultivars (e.g. Kufri Girdhari, Kufri '
                                                             'Himalini, Kufri Jyoti).',
                                                             'Utilize late-blight forecasting models (e.g. '
                                                             'Indo-Blightcast) to time preventive measures.',
                                                             'Practice 3-year crop rotation with '
                                                             'non-solanaceous crops.'],
                                'expert_consultation_guidance': 'Late blight is an explosive community-level '
                                                                'agricultural emergency. Immediately notify '
                                                                'your district horticulture officer or '
                                                                'ICAR-CPRI / local KVK upon first visual '
                                                                'confirmation.',
                                'source_institution': 'ICAR-CPRI Shimla & Cornell University Potato Late '
                                                      'Blight Program',
                                'source_title': 'Potato Late Blight Epidemiology, Forecasting, and Field '
                                                'Management',
                                'source_url': 'https://cpri.icar.gov.in/ & '
                                              'https://blogs.cornell.edu/livegpath/research/potato-late-blight/',
                                'date_accessed': '2026-11-16',
                                'verified_status': 'verified'},
    'Potato___healthy': {   'crop': 'Potato',
                            'disease': 'Healthy Plant',
                            'pathogen': 'None (Disease-free)',
                            'symptoms': [   'Uniform, lush dark-green compound pinnate leaves with clean, '
                                            'intact margins.',
                                            'Stout, erect stems forming a full, closed canopy across the '
                                            'furrows.',
                                            'Healthy underground stolons and vigorous developing tubers free '
                                            'of dry rot, scab, or vascular rings.',
                                            'Complete absence of foliar curling, blighting, water-soaked '
                                            'spots, or concentric rings.'],
                            'causes_and_conditions': 'Friable well-drained sandy loam soil with high organic '
                                                     'matter, soil pH 5.5-6.5, cool night temperatures '
                                                     '(15°C-20°C), adequate moisture during tuberization, '
                                                     'and balanced nutrition.',
                            'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                       'pathogen transmission.',
                            'cultural_management': [   'Hill up soil along rows at 25-30 days and 45 days '
                                                       'after planting to prevent tuber greening.',
                                                       'Ensure uniform moisture through furrow or drip '
                                                       'irrigation without causing waterlogging.',
                                                       'De-haulm vines 2 weeks before harvest to promote '
                                                       'tuber skin setting.',
                                                       'Store harvested seed tubers in well-ventilated, '
                                                       'sterilized diffused-light storage stores.'],
                            'organic_biological_methods': [   'Incorporate 20-25 tonnes/ha of well-rotted '
                                                              'farmyard manure (FYM) during land '
                                                              'preparation.',
                                                              'Treat seed tubers with bio-fertilizers '
                                                              '(Azotobacter and PSB) before planting.',
                                                              'Apply bio-stimulant foliar sprays during '
                                                              'tuber initiation to support uniform tuber '
                                                              'bulking.'],
                            'preventative_measures': [   'Use certified disease-free seed tubers from '
                                                         'trusted government nurseries.',
                                                         'Inspect lower canopy leaves twice weekly for early '
                                                         'lesion signs.',
                                                         'Rogue out any off-type or stunted plants '
                                                         'promptly.'],
                            'expert_consultation_guidance': 'None needed for healthy potato crops. Submit '
                                                            'soil and tuber samples to your district KVK for '
                                                            'certified seed health certification.',
                            'source_institution': 'ICAR-CPRI Shimla & UAS Dharwad',
                            'source_title': 'Commercial Potato Production Technology and Package of '
                                            'Practices',
                            'source_url': 'https://cpri.icar.gov.in/',
                            'date_accessed': '2026-11-16',
                            'verified_status': 'verified'},
    'Raspberry___healthy': {   'crop': 'Raspberry',
                               'disease': 'Healthy Plant',
                               'pathogen': 'None (Disease-free)',
                               'symptoms': [   'Vibrant green, compound trifoliate to pentafoliate leaves '
                                               'with silvery, finely pubescent undersides.',
                                               'Sturdy, upright primocanes and floricanes with clean bark; '
                                               'absence of cane lesions, leaf spots, or mosaic mottling.'],
                               'causes_and_conditions': 'Well-drained sandy loam soil rich in organic matter '
                                                        '(pH 6.0-6.8), full sunlight, good air circulation, '
                                                        'and consistent moisture without standing water.',
                               'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                          'pathogen transmission.',
                               'cultural_management': [   'Prune out and destroy spent floricanes '
                                                          'immediately after summer harvest.',
                                                          'Thin primocanes to 4-6 strong canes per foot of '
                                                          'row; trellis canes for optimal light and airflow.',
                                                          'Apply 3-4 inches of wood chip mulch along rows to '
                                                          'conserve moisture and suppress weeds.'],
                               'organic_biological_methods': [   'Apply well-cured compost around cane rows '
                                                                 'in spring.',
                                                                 'Spray compost tea or certified seaweed '
                                                                 'extract during bloom to promote vigorous '
                                                                 'cane growth.'],
                               'preventative_measures': [   'Weekly scouting of lower foliage for cane '
                                                            'blight or spider mites.',
                                                            'Ensure drip irrigation keeps foliage dry; '
                                                            'sanitize pruning shears between rows.'],
                               'expert_consultation_guidance': 'None needed for healthy raspberries. Consult '
                                                               'your local KVK or horticulture officer if '
                                                               'sudden cane wilt or leaf mottling appears.',
                               'source_institution': 'Penn State Extension & Oregon State University '
                                                     'Extension Service',
                               'source_title': 'Raspberry Production Guide: Cane Pruning, Sanitation, and '
                                               'Plant Health',
                               'source_url': 'https://extension.psu.edu/commercial-red-raspberry-production',
                               'date_accessed': '2026-11-16',
                               'verified_status': 'verified'},
    'Soybean___healthy': {   'crop': 'Soybean',
                             'disease': 'Healthy Plant',
                             'pathogen': 'None (Disease-free)',
                             'symptoms': [   'Healthy broad trifoliate leaves of deep green coloration with '
                                             'intact smooth margins.',
                                             'Strong upright stem with active, pink-interiored '
                                             'nitrogen-fixing root nodules on the root system.',
                                             'Uniform pod set without rust pustules, yellow mosaics, or '
                                             'bacterial blight lesions.'],
                             'causes_and_conditions': 'Deep, well-drained fertile loam soils (pH 6.0-7.0), '
                                                      'warm growing season temperatures (20°C-30°C), '
                                                      'adequate moisture during flowering and pod '
                                                      'development, and full sun.',
                             'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                        'pathogen transmission.',
                             'cultural_management': [   'Maintain optimal plant spacing (45 x 5 cm); conduct '
                                                        'intercultural weeding at 20 and 40 days after '
                                                        'sowing.',
                                                        'Provide supplemental irrigation during critical '
                                                        'pod-filling stages if rains fail.',
                                                        'Harvest when pods turn golden brown and moisture '
                                                        'content drops to 12-14%.'],
                             'organic_biological_methods': [   'Inoculate seeds with Bradyrhizobium '
                                                               'japonicum and Phosphate Solubilizing '
                                                               'Bacteria (PSB).',
                                                               'Apply well-decomposed FYM (5 tonnes/ha); '
                                                               'spray neem seed kernel extract (NSKE 5%) '
                                                               'against defoliators.'],
                             'preventative_measures': [   'Scout field weekly for signs of rust or soybean '
                                                          'mosaic virus.',
                                                          'Remove volunteer plants and weeds that harbor '
                                                          'aphid vectors.',
                                                          'Practice 2-3 year crop rotation with non-legumes '
                                                          '(wheat, maize).'],
                             'expert_consultation_guidance': 'None required for healthy soybean fields. '
                                                             'Consult your local KVK or ICAR-IISR Indore for '
                                                             'seed certification and soil fertility testing.',
                             'source_institution': 'ICAR-IISR (Indian Institute of Soybean Research, Indore) '
                                                   '& UAS Dharwad',
                             'source_title': 'Good Agricultural Practices for Soybean Production in India',
                             'source_url': 'https://iisrindore.icar.gov.in/',
                             'date_accessed': '2026-11-16',
                             'verified_status': 'verified'},
    'Squash___Powdery_mildew': {   'crop': 'Squash',
                                   'disease': 'Powdery Mildew',
                                   'pathogen': 'Podosphaera xanthii (syn. Sphaerotheca fuliginea) and '
                                               'Golovinomyces cichoracearum (Fungi)',
                                   'symptoms': [   'White, talcum-powder-like circular patches appearing on '
                                                   'upper and lower surfaces of leaves and petioles.',
                                                   'Spots enlarge and coalesce until the entire leaf surface '
                                                   'is covered in white powdery growth.',
                                                   'Leaves turn yellow, brown, and dry up prematurely, '
                                                   'leading to sunscalded and poorly ripened fruit.',
                                                   'Vines become defoliated, resulting in premature fruit '
                                                   'ripening with poor sugar content.'],
                                   'causes_and_conditions': 'Fungal mycelium overwinters on greenhouse weeds '
                                                            'or blows in from warmer regions. Thrives in '
                                                            'warm, dry climates with high relative humidity '
                                                            '(20°C to 28°C) and shaded, dense canopies. '
                                                            'Unlike most fungi, does not require free water '
                                                            'on leaves to germinate.',
                                   'spread_and_transmission': 'Prolific airborne conidia are carried by wind '
                                                              'currents across fields. Spreads rapidly '
                                                              'through dense vine canopies.',
                                   'cultural_management': [   'Plant squash at recommended spacing (1.5-2.0 '
                                                              'meters between rows) to promote airflow and '
                                                              'light penetration.',
                                                              'Choose open sunny planting sites; remove and '
                                                              'destroy heavily infested older leaves at the '
                                                              'base of vines.',
                                                              'Water at the base using drip irrigation; '
                                                              'avoid overhead watering that causes humidity '
                                                              'spikes.'],
                                   'organic_biological_methods': [   'Apply certified biological sprays of '
                                                                     'Bacillus subtilis, Bacillus '
                                                                     'amyloliquefaciens, or Ampelomyces '
                                                                     'quisqualis.',
                                                                     'Apply potassium bicarbonate or '
                                                                     'cold-pressed neem seed oil at 7-10 day '
                                                                     'intervals from early canopy '
                                                                     'development.'],
                                   'preventative_measures': [   'Select powdery mildew-resistant squash '
                                                                'cultivars (look for PMR labeling).',
                                                                'Control cucurbit weeds around fields; avoid '
                                                                'overhead sprinkler watering that causes '
                                                                'humidity spikes.'],
                                   'expert_consultation_guidance': 'If white powdery coating covers more '
                                                                   'than 15% of middle canopy foliage before '
                                                                   'fruit sizing, consult your local KVK or '
                                                                   'ICAR-IIVR extension officer for '
                                                                   'bio-fungicidal spray schedules.',
                                   'source_institution': 'ICAR-IIVR (Indian Institute of Vegetable Research, '
                                                         'Varanasi) & Cornell Extension',
                                   'source_title': 'Management of Powdery Mildew in Cucurbit Crops',
                                   'source_url': 'https://iivr.icar.gov.in/ & '
                                                 'https://www.vegetables.cornell.edu/',
                                   'date_accessed': '2026-11-16',
                                   'verified_status': 'verified'},
    'Strawberry___Leaf_scorch': {   'crop': 'Strawberry',
                                    'disease': 'Leaf Scorch',
                                    'pathogen': 'Diplocarpon earlianum (Fungus)',
                                    'symptoms': [   'Irregular, purplish-red to dark brown spots developing '
                                                    'on upper leaf surfaces.',
                                                    'Centers of spots darken and turn brown or black without '
                                                    'a white center (distinguishing from common leaf spot).',
                                                    'Lesions coalesce, causing leaf margins to curl upward, '
                                                    'scorch, and appear burned or blight-damaged.',
                                                    'In severe cases, purplish lesions spread to petioles, '
                                                    'calyxes, and fruit pedicels, stunting fruit growth.'],
                                    'causes_and_conditions': 'Overwinters in infected dead strawberry '
                                                             'leaves. Ascospores and conidia released during '
                                                             'spring. Favored by warm humid weather (15°C to '
                                                             '25°C) and prolonged leaf wetness (>10 hours).',
                                    'spread_and_transmission': 'Conidia are splashed by rain or overhead '
                                                               'irrigation droplets. Wind disperses '
                                                               'ascospores across adjacent rows. Tools and '
                                                               'field workers spread spores when foliage is '
                                                               'wet.',
                                    'cultural_management': [   'Prune and destroy dead or heavily scorched '
                                                               'older leaves after harvest or bed '
                                                               'renovation.',
                                                               'Water at the base of plants using drip '
                                                               'irrigation; strictly avoid overhead watering '
                                                               'that keeps foliage wet.',
                                                               'Ensure adequate spacing between runner '
                                                               'plants (12-18 inches) and keep rows narrow '
                                                               'to promote rapid leaf drying and aeration.',
                                                               'Apply clean straw mulch around the base of '
                                                               'plants to prevent soil-borne fungal spores '
                                                               'from splashing onto foliage.'],
                                    'organic_biological_methods': [   'Apply certified bio-fungicides '
                                                                      'containing Bacillus subtilis or '
                                                                      'Trichoderma species to suppress '
                                                                      'fungal germination on crowns.',
                                                                      'Apply preventative sprays of '
                                                                      'cold-pressed neem seed oil early in '
                                                                      'the season as a protective foliar '
                                                                      'barrier.',
                                                                      'Deploy certified bio-approved '
                                                                      'copper-based formulations prior to '
                                                                      'heavy flowering according to organic '
                                                                      'standards.'],
                                    'preventative_measures': [   'Plant certified disease-free runner crowns '
                                                                 'or plugs from inspected, reputable '
                                                                 'nurseries.',
                                                                 'Select scorch-resistant or scorch-tolerant '
                                                                 'strawberry varieties suited to your '
                                                                 'growing region.',
                                                                 'Plant on raised beds to optimize water '
                                                                 'drainage and avoid waterlogged soil '
                                                                 'conditions.',
                                                                 'Practice 2 to 3-year crop rotation with '
                                                                 'non-host crops before re-establishing '
                                                                 'strawberry beds.'],
                                    'expert_consultation_guidance': 'If purplish scorching spreads to more '
                                                                    'than 20% of new leaf canopy or affects '
                                                                    'flower trusses during fruit set, '
                                                                    'consult your local Krishi Vigyan Kendra '
                                                                    '(KVK) or State Agricultural Extension '
                                                                    'Specialist with fresh leaf specimens '
                                                                    'for district-specific management.',
                                    'source_institution': 'ICAR-IIHR Bengaluru & University of Florida IFAS '
                                                          'Extension',
                                    'source_title': 'Strawberry Leaf Scorch Biology and Integrated Disease '
                                                    'Management',
                                    'source_url': 'https://www.iihr.res.in/ & https://edis.ifas.ufl.edu/',
                                    'date_accessed': '2026-11-16',
                                    'verified_status': 'verified'},
    'Strawberry___healthy': {   'crop': 'Strawberry',
                                'disease': 'Healthy Plant',
                                'pathogen': 'None (Disease-free)',
                                'symptoms': [   'Vibrant green trifoliate leaves without purple or brown '
                                                'necrotic spotting.',
                                                'Sturdy petioles, healthy white root systems, and vigorous '
                                                'crown growth.',
                                                'Absence of necrotic margins, purple spotting, or mildew.'],
                                'causes_and_conditions': 'Well-drained sandy loam soil rich in organic '
                                                         'matter (pH 5.8-6.5), raised beds, full sun, steady '
                                                         'moisture via drip, and weed-free straw mulching.',
                                'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                           'pathogen transmission.',
                                'cultural_management': [   'Maintain consistent soil moisture through drip '
                                                           'irrigation without flooding crowns.',
                                                           'Maintain clean straw mulching and remove '
                                                           'excessive runners to preserve crown vigor.',
                                                           'Prune excessive daughter runners to focus crown '
                                                           'energy; ensure proper spacing (30-40 cm).'],
                                'organic_biological_methods': [   'Apply balanced compost tea or '
                                                                  'bio-fertilizers to sustain vigorous root '
                                                                  'and runner development.',
                                                                  'Drench root zones with Trichoderma '
                                                                  'harzianum to promote healthy root '
                                                                  'architecture.'],
                                'preventative_measures': [   'Scout lower leaf canopy weekly for early signs '
                                                             'of leaf scorch or leaf spot.',
                                                             'Maintain weed-free beds to minimize competing '
                                                             'vegetation and humidity traps.',
                                                             'Replace strawberry planting beds every 2-3 '
                                                             'years to avoid soil-borne pathogen buildup.'],
                                'expert_consultation_guidance': 'None required. Maintain routine strawberry '
                                                                'bed management. Consult your local KVK for '
                                                                'runner nutrition and soil testing.',
                                'source_institution': 'ICAR-IIHR Bengaluru & UAS Bangalore',
                                'source_title': 'Commercial Strawberry Production and Crown Management Guide',
                                'source_url': 'https://www.iihr.res.in/ & https://uasbangalore.edu.in/',
                                'date_accessed': '2026-11-16',
                                'verified_status': 'verified'},
    'Tomato___Bacterial_spot': {   'crop': 'Tomato',
                                   'disease': 'Bacterial Spot',
                                   'pathogen': 'Xanthomonas perforans / Xanthomonas euvesicatoria (Bacteria)',
                                   'symptoms': [   'Small, dark, greasy, water-soaked angular spots on '
                                                   'leaves, becoming black with greasy margins.',
                                                   'Spots on older leaves have translucent margins; '
                                                   'extensive spotting causes yellowing, blighting, and '
                                                   'severe defoliation.',
                                                   'Green fruit develops small black scabby pustules that '
                                                   'may crack and lower marketability.'],
                                   'causes_and_conditions': 'Bacteria survive on and in seeds, on volunteer '
                                                            'tomato plants, and on solanaceous weeds. '
                                                            'Favored by warm temperatures (24°C to 30°C) '
                                                            'with persistent high humidity, frequent '
                                                            'rainstorms, and overhead irrigation.',
                                   'spread_and_transmission': 'Splashing water from rain and overhead '
                                                              'sprinkler risers spreads bacteria rapidly. '
                                                              'Field workers and tools brushing wet foliage '
                                                              'transmit bacteria; enters through stomata and '
                                                              'broken trichomes.',
                                   'cultural_management': [   'Strictly avoid touching or working in tomato '
                                                              'beds when leaves are wet.',
                                                              'Use drip irrigation exclusively; eradicate '
                                                              'nightshade and solanaceous weeds.',
                                                              'Prune lower infected foliage with disinfected '
                                                              'shears; deep-plow crop residues.'],
                                   'organic_biological_methods': [   'Hot water seed treatment (50°C for 25 '
                                                                     'minutes) before sowing.',
                                                                     'Apply certified copper octanoate or '
                                                                     'copper hydroxide sprays combined with '
                                                                     'biological Bacillus amyloliquefaciens '
                                                                     'or bacteriophages.',
                                                                     'Spray bio-antagonist Pseudomonas '
                                                                     'fluorescens.'],
                                   'preventative_measures': [   'Use certified pathogen-free seeds and '
                                                                'inspected nursery transplants.',
                                                                'Practice a 2-3 year crop rotation with '
                                                                'non-solanaceous crops (maize, beans, '
                                                                'sorghum).',
                                                                'Avoid planting adjacent to pepper or older '
                                                                'tomato fields.'],
                                   'expert_consultation_guidance': 'If defoliation exceeds 15% during early '
                                                                   'fruit setting, consult your local KVK or '
                                                                   'state horticulture officer for '
                                                                   'district-approved bactericide '
                                                                   'strategies.',
                                   'source_institution': 'ICAR-IIHR Bengaluru & University of Florida IFAS',
                                   'source_title': 'Bacterial Spot of Tomato: Diagnostic Guide and '
                                                   'Integrated Management',
                                   'source_url': 'https://www.iihr.res.in/ & '
                                                 'https://edis.ifas.ufl.edu/publication/VH056',
                                   'date_accessed': '2026-11-16',
                                   'verified_status': 'verified'},
    'Tomato___Early_blight': {   'crop': 'Tomato',
                                 'disease': 'Early Blight',
                                 'pathogen': 'Alternaria solani (Fungus)',
                                 'symptoms': [   'Concentric dark brown to black rings forming target-like '
                                                 'patterns on older leaves.',
                                                 'Yellow chlorotic halos surrounding lesions.',
                                                 'Gradual defoliation starting from bottom leaves upward.',
                                                 'Collar rot on seedling stems and dark leathery sunken '
                                                 'lesions on fruit stem ends.'],
                                 'causes_and_conditions': 'Conidia overwinter in infected crop debris, '
                                                          'solanaceous weeds, and seed. Favored by warm '
                                                          'temperatures (24°C to 29°C), heavy dews, frequent '
                                                          'rain showers, and plants under nutritional or '
                                                          'heavy fruit-load stress.',
                                 'spread_and_transmission': 'Wind currents carry conidia across fields; '
                                                            'splashing rain droplets spread spores from '
                                                            'infested soil onto lower leaves. Infected '
                                                            'gardening shears and equipment can transfer '
                                                            'spores.',
                                 'cultural_management': [   'Prune and destroy infected lower leaves to '
                                                            'prevent splash dispersal.',
                                                            'Water at the base of plants using drip '
                                                            'irrigation; avoid overhead watering.',
                                                            'Stake and space plants adequately (60 x 45 cm) '
                                                            'to ensure good aeration and dry foliage.',
                                                            'Mulch heavily around the base to prevent '
                                                            'soil-borne fungal spores from splashing onto '
                                                            'leaves.'],
                                 'organic_biological_methods': [   'Apply certified bio-antagonist '
                                                                   'formulations such as Trichoderma '
                                                                   'harzianum or Bacillus subtilis to root '
                                                                   'zones.',
                                                                   'Use cold-pressed neem seed extract '
                                                                   'sprays as a protective foliar barrier.'],
                                 'preventative_measures': [   'Practice a 2 to 3-year crop rotation with '
                                                              'non-solanaceous crops (avoid planting after '
                                                              'potato, eggplant, or pepper).',
                                                              'Use certified pathogen-free seeds and '
                                                              'disease-resistant tomato varieties.',
                                                              'Deep plow crop residues immediately after '
                                                              'final harvest.'],
                                 'expert_consultation_guidance': 'If lesions rapidly progress upward past '
                                                                 'the lower third of the plant canopy during '
                                                                 'warm humid weather, contact your local '
                                                                 'Krishi Vigyan Kendra (KVK) or State '
                                                                 'Agricultural Extension Officer for '
                                                                 'registered commercial recommendations '
                                                                 'suitable for your district.',
                                 'source_institution': 'ICAR-IIHR Bengaluru & University of California IPM',
                                 'source_title': 'Tomato Early Blight Biology and Integrated Cultural '
                                                 'Management',
                                 'source_url': 'https://www.iihr.res.in/ & '
                                               'https://ipm.ucanr.edu/agriculture/tomato/early-blight/',
                                 'date_accessed': '2026-11-16',
                                 'verified_status': 'verified'},
    'Tomato___Late_blight': {   'crop': 'Tomato',
                                'disease': 'Late Blight',
                                'pathogen': 'Phytophthora infestans (Oomycete)',
                                'symptoms': [   'Large, irregular water-soaked pale green lesions turning '
                                                'dark brown to purplish-black.',
                                                'Delicate white cottony mildew growth on leaf undersides '
                                                'under humid/foggy conditions.',
                                                'Rapid collapse and browning of entire leaf foliage and '
                                                'stems.',
                                                'Fruit develops large, firm, greasy olive-brown lesions that '
                                                'render it unmarketable.'],
                                'causes_and_conditions': 'Overwinters in infected potato tubers, volunteer '
                                                         'plants, and greenhouse tomato crops. Highly '
                                                         'destructive disease favored by cool, wet, foggy '
                                                         'weather (12°C to 22°C) with prolonged relative '
                                                         'humidity (>90%).',
                                'spread_and_transmission': 'Windborne sporangia can travel miles on air '
                                                           'currents; rain splash distributes spores across '
                                                           'the canopy. Free water on leaves is required for '
                                                           'zoospore swimming and penetration.',
                                'cultural_management': [   'Immediately remove and deeply bury or burn '
                                                           'severely blighted plants; do not compost.',
                                                           'Keep foliage dry by avoiding evening irrigation '
                                                           'and maximizing air movement.',
                                                           'Sanitize all garden shears and equipment with '
                                                           '70% alcohol between handling beds.'],
                                'organic_biological_methods': [   'Apply preventive bio-approved '
                                                                  'copper-based sprays (Bordeaux mixture or '
                                                                  'copper oxychloride) prior to anticipated '
                                                                  'cool rainy periods.',
                                                                  'Apply Trichoderma harzianum to root '
                                                                  'zones.'],
                                'preventative_measures': [   'Plant resistant tomato varieties (e.g. '
                                                             'Mountain Magic, Defiant, Legend).',
                                                             'Avoid planting tomatoes adjacent to potato '
                                                             'fields; space plants widely; scout fields '
                                                             'twice weekly during cool foggy weather.'],
                                'expert_consultation_guidance': 'Late blight is an explosive community-level '
                                                                'agricultural emergency. Immediate '
                                                                'notification to your district horticulture '
                                                                'officer or local KVK is advised upon first '
                                                                'visual confirmation.',
                                'source_institution': 'ICAR-IIHR Bengaluru & Cornell Vegetable Program',
                                'source_title': 'Late Blight on Tomato: Biology, Forecasting, and Field '
                                                'Control',
                                'source_url': 'https://www.iihr.res.in/ & '
                                              'https://vegetablemdonline.ppath.cornell.edu/',
                                'date_accessed': '2026-11-16',
                                'verified_status': 'verified'},
    'Tomato___Leaf_Mold': {   'crop': 'Tomato',
                              'disease': 'Leaf Mold',
                              'pathogen': 'Passalora fulva (syn. Fulvia fulva, Cladosporium fulvum) (Fungus)',
                              'symptoms': [   'Pale green to yellow chlorotic spots with indefinite margins '
                                              'on upper leaf surfaces.',
                                              'Corresponding velvety olive-green to brownish-gray mold '
                                              'growth develops on the lower leaf surface.',
                                              'Leaves curl, wither, and drop prematurely; typically begins '
                                              'on older leaves and works upward.'],
                              'causes_and_conditions': 'Conidia survive in crop residue and greenhouse '
                                                       'structures. Favored by warm temperatures (21°C to '
                                                       '24°C) with persistent high relative humidity (>85%); '
                                                       'very common and destructive in polyhouses, high '
                                                       'tunnels, and poorly ventilated greenhouses.',
                              'spread_and_transmission': 'Conidia are easily spread by air currents, '
                                                         "splashing water, workers' clothing, and pruning "
                                                         'tools; sporulates profusely under humid '
                                                         'microclimates.',
                              'cultural_management': [   'In polyhouses, maximize ventilation through '
                                                         'exhaust fans and ridge vents.',
                                                         'Space plants widely and prune lower suckers to '
                                                         'open canopy airflow.',
                                                         'Maintain heating or venting at dusk to prevent dew '
                                                         'formation; avoid overhead watering.'],
                              'organic_biological_methods': [   'Apply certified biological Bacillus '
                                                                'subtilis or Trichoderma foliar sprays.',
                                                                'Apply potassium bicarbonate or certified '
                                                                'bio-copper formulations at early symptom '
                                                                'onset.'],
                              'preventative_measures': [   'Select tomato varieties with Cf resistance '
                                                           'genes.',
                                                           'Thoroughly wash and sanitize greenhouse frames '
                                                           'and plastic between crop cycles; practice crop '
                                                           'rotation in open fields.'],
                              'expert_consultation_guidance': 'If leaf mold causes defoliation exceeding 20% '
                                                              'in greenhouse or polyhouse cultivation, '
                                                              'consult your local KVK or polyhouse extension '
                                                              'specialist for humidity management.',
                              'source_institution': 'ICAR-IIHR Bengaluru & Ohio State University Extension',
                              'source_title': 'Tomato Leaf Mold in High Tunnels and Greenhouses: '
                                              'Identification and Management',
                              'source_url': 'https://www.iihr.res.in/ & '
                                            'https://ohioline.osu.edu/factsheet/plpath-veg-05',
                              'date_accessed': '2026-11-16',
                              'verified_status': 'verified'},
    'Tomato___Septoria_leaf_spot': {   'crop': 'Tomato',
                                       'disease': 'Septoria Leaf Spot',
                                       'pathogen': 'Septoria lycopersici (Fungus)',
                                       'symptoms': [   'Numerous small, circular spots (2-3 mm) with dark '
                                                       'brown margins and tan or light gray centers.',
                                                       'Tiny black pin-point specks (pycnidia) are visible '
                                                       'in the center of mature spots.',
                                                       'Heavily infected leaves turn yellow, shrivel, and '
                                                       'drop prematurely, exposing fruit to sunscald.'],
                                       'causes_and_conditions': 'Overwinters on infected solanaceous crop '
                                                                'residues, volunteer tomatoes, and weed '
                                                                'hosts (horsenettle, nightshade). Favored by '
                                                                'moderate to warm temperatures (20°C to '
                                                                '26°C) and prolonged periods of wet, rainy, '
                                                                'or humid weather.',
                                       'spread_and_transmission': 'Spores (conidia) are exuded from pycnidia '
                                                                  'in gelatinous threads and splashed by '
                                                                  'rain or overhead irrigation onto lower '
                                                                  'leaves; workers and tools moving through '
                                                                  'wet fields transmit spores.',
                                       'cultural_management': [   'Prune off and destroy lower infected '
                                                                  'leaves; apply a 3-4 inch layer of organic '
                                                                  'mulch around plants to prevent '
                                                                  'soil-splash.',
                                                                  'Water strictly at ground level using drip '
                                                                  'irrigation; stake and prune plants for '
                                                                  'airflow.'],
                                       'organic_biological_methods': [   'Apply preventative bio-approved '
                                                                         'copper-based formulations or '
                                                                         'sulfur sprays early in the season.',
                                                                         'Deploy Bacillus amyloliquefaciens '
                                                                         'or Trichoderma harzianum foliar '
                                                                         'sprays.'],
                                       'preventative_measures': [   'Practice a 2-3 year crop rotation away '
                                                                    'from solanaceous crops; use certified '
                                                                    'disease-free seed.',
                                                                    'Clean and disinfect stakes and cages '
                                                                    'with 10% bleach solution between '
                                                                    'seasons; eradicate weed hosts around '
                                                                    'field borders.'],
                                       'expert_consultation_guidance': 'If Septoria lesions progress rapidly '
                                                                       'up to the mid-canopy during early '
                                                                       'flowering, consult your local KVK or '
                                                                       'agricultural extension officer for '
                                                                       'disease intensity indexing.',
                                       'source_institution': 'ICAR-IIHR Bengaluru & University of Missouri '
                                                             'Extension',
                                       'source_title': 'Septoria Leaf Spot of Tomato: Biology and Integrated '
                                                       'Cultural Control',
                                       'source_url': 'https://www.iihr.res.in/ & '
                                                     'https://extension.missouri.edu/publications/g6202',
                                       'date_accessed': '2026-11-16',
                                       'verified_status': 'verified'},
    'Tomato___Spider_mites Two-spotted_spider_mite': {   'crop': 'Tomato',
                                                         'disease': 'Two-spotted Spider Mite Infestation',
                                                         'pathogen': 'Tetranychus urticae (Acari: '
                                                                     'Tetranychidae) (Arachnid mite pest)',
                                                         'symptoms': [   'Fine yellow or whitish stippling '
                                                                         '(speckling) on upper leaf '
                                                                         'surfaces.',
                                                                         'Leaf undersides show fine webbing; '
                                                                         'as mite populations surge, leaves '
                                                                         'turn bronze, yellow, dry up, and '
                                                                         'drop.',
                                                                         'Plants become covered in dense '
                                                                         'silken webbing; severe '
                                                                         'infestations stunt plant growth '
                                                                         'and reduce fruit yield.'],
                                                         'causes_and_conditions': 'Mites overwinter as mated '
                                                                                  'females in field margins, '
                                                                                  'crop debris, and weeds. '
                                                                                  'Reproduction explodes in '
                                                                                  'hot, dry, dusty weather '
                                                                                  '(>30°C and low humidity); '
                                                                                  'broad-spectrum '
                                                                                  'insecticide sprays often '
                                                                                  'trigger outbreaks by '
                                                                                  'eliminating natural '
                                                                                  'predatory mites.',
                                                         'spread_and_transmission': 'Mites disperse by '
                                                                                    'crawling between '
                                                                                    'touching plant leaves '
                                                                                    "and by 'ballooning' on "
                                                                                    'wind currents using '
                                                                                    'silken threads; '
                                                                                    'workers, machinery, and '
                                                                                    'contaminated '
                                                                                    'transplants also '
                                                                                    'transfer mites.',
                                                         'cultural_management': [   'Avoid water stress by '
                                                                                    'maintaining adequate, '
                                                                                    'consistent irrigation.',
                                                                                    'Wash dusty field '
                                                                                    'roadways or use '
                                                                                    'windbreaks to reduce '
                                                                                    'dust deposits that '
                                                                                    'encourage mite '
                                                                                    'outbreaks.',
                                                                                    'Promptly remove and '
                                                                                    'destroy heavily '
                                                                                    'infested plants.'],
                                                         'organic_biological_methods': [   'Release '
                                                                                           'predatory mites '
                                                                                           '(Phytoseiulus '
                                                                                           'persimilis or '
                                                                                           'Neoseiulus '
                                                                                           'californicus) at '
                                                                                           'first sign of '
                                                                                           'stippling.',
                                                                                           'Apply '
                                                                                           'cold-pressed '
                                                                                           'neem seed oil '
                                                                                           '(0.5-1.0%) or '
                                                                                           'insecticidal '
                                                                                           'potassium soaps '
                                                                                           'to leaf '
                                                                                           'undersides where '
                                                                                           'mites colonize.',
                                                                                           'Spray bio-agent '
                                                                                           'Beauveria '
                                                                                           'bassiana.'],
                                                         'preventative_measures': [   'Scout leaf undersides '
                                                                                      'weekly using a 10x '
                                                                                      'hand lens; maintain '
                                                                                      'weed-free headlands.',
                                                                                      'Avoid indiscriminate '
                                                                                      'synthetic chemical '
                                                                                      'sprays that kill '
                                                                                      'beneficial predators; '
                                                                                      'preserve field '
                                                                                      'beneficial insect '
                                                                                      'diversity.'],
                                                         'expert_consultation_guidance': 'If webbing is '
                                                                                         'visible on top '
                                                                                         'terminal shoots or '
                                                                                         'covers more than '
                                                                                         '20% of the canopy, '
                                                                                         'contact your '
                                                                                         'district '
                                                                                         'horticulture '
                                                                                         'entomologist or '
                                                                                         'KVK specialist for '
                                                                                         'biological release '
                                                                                         'recommendations.',
                                                         'source_institution': 'ICAR-IIHR (Division of '
                                                                               'Entomology) & UC Davis IPM',
                                                         'source_title': 'Two-Spotted Spider Mite Management '
                                                                         'in Tomato: Biological Control and '
                                                                         'Biorational Sprays',
                                                         'source_url': 'https://www.iihr.res.in/ & '
                                                                       'https://ipm.ucanr.edu/agriculture/tomato/spider-mites/',
                                                         'date_accessed': '2026-11-16',
                                                         'verified_status': 'verified'},
    'Tomato___Target_Spot': {   'crop': 'Tomato',
                                'disease': 'Target Spot',
                                'pathogen': 'Corynespora cassiicola (Fungus)',
                                'symptoms': [   'Small, pinpoint, brown water-soaked spots on leaves that '
                                                'enlarge into circular to irregular lesions (up to 10-12 mm) '
                                                'with pale brown centers and dark brown margins.',
                                                'Distinct concentric rings often develop inside lesions.',
                                                'Causes severe defoliation and sunken brown circular lesions '
                                                'with concentric rings on fruit.'],
                                'causes_and_conditions': 'Survives on crop residues, solanaceous weeds, and '
                                                         'alternative crop hosts (cotton, soybean, '
                                                         'cucumber). Favored by warm, humid tropical and '
                                                         'subtropical weather (20°C to 28°C) with persistent '
                                                         'leaf wetness or high humidity (>80%).',
                                'spread_and_transmission': 'Conidia are windblown and rain-splashed from '
                                                           'debris and infected lower leaves; spread is '
                                                           'intensified by overhead irrigation and dense, '
                                                           'shaded canopies.',
                                'cultural_management': [   'Prune and remove lower infected leaves; stake '
                                                           'and trellis plants to improve air circulation.',
                                                           'Use drip irrigation to keep foliage dry; mulch '
                                                           'soil heavily around plants to prevent '
                                                           'soil-splash.',
                                                           'Avoid excessive nitrogen that creates dense leaf '
                                                           'canopies.'],
                                'organic_biological_methods': [   'Apply certified copper hydroxide or '
                                                                  'copper octanoate foliar sprays at 7-10 '
                                                                  'day intervals.',
                                                                  'Deploy bio-fungicides containing Bacillus '
                                                                  'subtilis or Trichoderma harzianum to '
                                                                  'suppress spore germination.'],
                                'preventative_measures': [   'Practice a 2-3 year crop rotation with '
                                                             'non-host crops (corn, grasses).',
                                                             'Eliminate solanaceous weeds from field '
                                                             'borders; destroy crop residues immediately '
                                                             'after harvest through deep incorporation.'],
                                'expert_consultation_guidance': 'If target spot lesions spread rapidly into '
                                                                'the upper canopy during fruit setting, '
                                                                'consult your local KVK or ICAR-IIHR '
                                                                'extension pathologist for registered '
                                                                'bio-management options.',
                                'source_institution': 'ICAR-IIHR Bengaluru & University of Florida IFAS '
                                                      'Extension',
                                'source_title': 'Target Spot of Tomato: Symptoms, Etiology, and Cultural '
                                                'Control',
                                'source_url': 'https://www.iihr.res.in/ & '
                                              'https://edis.ifas.ufl.edu/publication/PP156',
                                'date_accessed': '2026-11-16',
                                'verified_status': 'verified'},
    'Tomato___Tomato_Yellow_Leaf_Curl_Virus': {   'crop': 'Tomato',
                                                  'disease': 'Tomato Yellow Leaf Curl Virus (TYLCV)',
                                                  'pathogen': 'Tomato yellow leaf curl virus (Begomovirus, '
                                                              'family Geminiviridae)',
                                                  'symptoms': [   'Severe upward curling and cupping of leaf '
                                                                  'margins; leaves become small, crinkled, '
                                                                  'and show marked interveinal chlorosis '
                                                                  '(yellowing).',
                                                                  'Plants become severely stunted with an '
                                                                  "upright 'bushy' appearance.",
                                                                  'Flower drop occurs and fruit set is '
                                                                  'severely curtailed or absent if infected '
                                                                  'early.'],
                                                  'causes_and_conditions': 'Transmitted persistently by the '
                                                                           'whitefly vector Bemisia tabaci. '
                                                                           'Not seedborne or mechanically '
                                                                           'transmitted by touch. Virus '
                                                                           'thrives in warm, dry weather '
                                                                           'conditions that favor rapid '
                                                                           'whitefly population expansion.',
                                                  'spread_and_transmission': 'Adult whiteflies acquire the '
                                                                             'virus after feeding on '
                                                                             'infected weeds or crops for '
                                                                             '15-30 minutes and transmit it '
                                                                             'to healthy tomato plants '
                                                                             'throughout their lifespan; '
                                                                             'wind carries whiteflies over '
                                                                             'several miles.',
                                                  'cultural_management': [   'Rogue and immediately burn or '
                                                                             'deeply bury symptomatic plants '
                                                                             'during the first 4-6 weeks '
                                                                             'after transplanting.',
                                                                             'Install 40-50 mesh '
                                                                             'insect-proof netting in '
                                                                             'seedling nursery beds.',
                                                                             'Install yellow sticky cards (1 '
                                                                             'trap per 100 sq meters) to '
                                                                             'trap and monitor whiteflies.'],
                                                  'organic_biological_methods': [   'Apply botanical sprays '
                                                                                    'of 1% neem oil or 5% '
                                                                                    'neem seed kernel '
                                                                                    'extract (NSKE) at 5-7 '
                                                                                    'day intervals to repel '
                                                                                    'whiteflies and disrupt '
                                                                                    'nymphal development.',
                                                                                    'Release parasitoids '
                                                                                    '(Encarsia formosa) or '
                                                                                    'spray Verticillium '
                                                                                    'lecanii / Beauveria '
                                                                                    'bassiana.'],
                                                  'preventative_measures': [   'Grow TYLCV-resistant or '
                                                                               'tolerant tomato hybrids '
                                                                               '(e.g. Arka Rakshak, Arka '
                                                                               'Samrat, US-440).',
                                                                               'Install silver or yellow '
                                                                               'reflective plastic mulches '
                                                                               'that disorient flying '
                                                                               'whiteflies.',
                                                                               'Establish a 2-month '
                                                                               'host-free period before '
                                                                               'planting.'],
                                                  'expert_consultation_guidance': 'If whitefly populations '
                                                                                  'exceed 5-10 adults per '
                                                                                  'plant during early '
                                                                                  'vegetative growth or '
                                                                                  'yellow leaf curl symptoms '
                                                                                  'exceed 5%, immediately '
                                                                                  'contact your district KVK '
                                                                                  'or state horticulture '
                                                                                  'officer for vector '
                                                                                  'management protocols.',
                                                  'source_institution': 'ICAR-IIHR Bengaluru & World '
                                                                        'Vegetable Center (AVRDC)',
                                                  'source_title': 'Tomato Yellow Leaf Curl Virus Management '
                                                                  'and Vector Control in India',
                                                  'source_url': 'https://www.iihr.res.in/ & '
                                                                'https://worldveg.org/',
                                                  'date_accessed': '2026-11-16',
                                                  'verified_status': 'verified'},
    'Tomato___Tomato_mosaic_virus': {   'crop': 'Tomato',
                                        'disease': 'Tomato Mosaic Virus (ToMV)',
                                        'pathogen': 'Tomato mosaic virus (Tobamovirus)',
                                        'symptoms': [   'Mottling of leaves with alternating light green and '
                                                        'dark green patches.',
                                                        'Leaves may become distorted, blistered, or narrowed '
                                                        "into a 'shoestring' or 'fern-like' appearance.",
                                                        'Plants are moderately stunted; fruit may ripen '
                                                        'unevenly with internal brown necrotic streaking.'],
                                        'causes_and_conditions': 'Extremely stable and durable virus that '
                                                                 'survives for years in dry crop residues, '
                                                                 'on seed coats, and on greenhouse surfaces. '
                                                                 'Highly infectious and easily spread '
                                                                 'through mechanical contact.',
                                        'spread_and_transmission': 'Spread primarily by mechanical contact: '
                                                                   "workers' hands, pruning shears, stakes, "
                                                                   'brushing against plants, and grafting; '
                                                                   'smokers can transmit the virus from '
                                                                   'tobacco products; rarely transmitted by '
                                                                   'insects; seedborne on external seed '
                                                                   'coat.',
                                        'cultural_management': [   'Workers must wash hands with soap and '
                                                                   'water or 20% non-fat dry milk solution '
                                                                   'before handling plants.',
                                                                   'Dip pruning shears in 10% trisodium '
                                                                   'phosphate (TSP) or 20% skim milk '
                                                                   'solution between every plant.',
                                                                   'Rogue out and destroy infected plants '
                                                                   'immediately (do not touch adjacent '
                                                                   'plants).'],
                                        'organic_biological_methods': [   'Treat seeds with 10% trisodium '
                                                                          'phosphate (TSP) for 15 minutes '
                                                                          'followed by thorough rinsing to '
                                                                          'eliminate external virus.',
                                                                          'Apply bio-formulations of '
                                                                          'Bacillus subtilis to stimulate '
                                                                          'systemic acquired resistance '
                                                                          '(SAR).'],
                                        'preventative_measures': [   'Plant certified virus-free seeds and '
                                                                     'certified resistant cultivars carrying '
                                                                     'Tm-1, Tm-2, or Tm-2^2 resistance '
                                                                     'genes.',
                                                                     'Strictly prohibit tobacco use inside '
                                                                     'greenhouses and near tomato plots.',
                                                                     'Steam-sterilize or solarize nursery '
                                                                     'soil.'],
                                        'expert_consultation_guidance': 'If widespread mosaic mottling or '
                                                                        'shoestring distortion appears in '
                                                                        'greenhouse or commercial tomato '
                                                                        'beds, contact your local KVK or '
                                                                        'ICAR-IIHR plant virologist for '
                                                                        'serological or PCR confirmation.',
                                        'source_institution': 'ICAR-IIHR Bengaluru & University of '
                                                              'California IPM',
                                        'source_title': 'Tomato Mosaic Virus (ToMV): Transmission, '
                                                        'Sanitation, and Resistant Cultivars',
                                        'source_url': 'https://www.iihr.res.in/ & '
                                                      'https://ipm.ucanr.edu/agriculture/tomato/tomato-mosaic/',
                                        'date_accessed': '2026-11-16',
                                        'verified_status': 'verified'},
    'Tomato___healthy': {   'crop': 'Tomato',
                            'disease': 'Healthy Plant',
                            'pathogen': 'None (Disease-free)',
                            'symptoms': [   'Lush, vibrant green pinnate foliage with clean serrated margins '
                                            'and characteristic glandular hairs.',
                                            'Stout, sturdy stems; healthy yellow flower clusters and firm, '
                                            'glossy green developing fruit.',
                                            'Absence of spots, chlorotic halos, or curling.'],
                            'causes_and_conditions': 'Well-drained sandy loam or clay loam soil rich in '
                                                     'organic matter (pH 6.0-6.8), warm temperatures (21°C '
                                                     'to 29°C), 6-8 hours of direct daily sunlight, and '
                                                     'consistent drip irrigation.',
                            'spread_and_transmission': 'Not applicable. Plant is healthy with no active '
                                                       'pathogen transmission.',
                            'cultural_management': [   'Stake or cage plants to keep foliage and fruit '
                                                       'elevated above the soil.',
                                                       'Prune lower suckers to maintain a balanced canopy '
                                                       'structure.',
                                                       'Apply 3-4 inches of clean straw or plastic mulch to '
                                                       'suppress weeds and conserve root moisture; irrigate '
                                                       'at soil level.'],
                            'organic_biological_methods': [   'Incorporate well-cured compost (20 tonnes/ha) '
                                                              'or vermicompost into planting beds.',
                                                              'Apply biofertilizers (Azotobacter and '
                                                              'Phosphobacteria).',
                                                              'Spray cow dung-urine slurry (Jeevamrutha) or '
                                                              'bio-stimulants periodically to support '
                                                              'vigorous vegetative flushes.'],
                            'preventative_measures': [   'Weekly visual scouting of lower canopy leaves and '
                                                         'leaf undersides for early spots or pests.',
                                                         'Install yellow sticky traps for whiteflies and '
                                                         'pheromone traps for fruit borer; maintain '
                                                         'weed-free borders.'],
                            'expert_consultation_guidance': 'None needed for healthy tomato crops. Submit '
                                                            'annual soil and leaf tissue samples to your '
                                                            'local KVK laboratory for optimized fertilizer '
                                                            'scheduling.',
                            'source_institution': 'ICAR-IIHR Bengaluru & UAS Bangalore',
                            'source_title': 'Tomato Production Technology and Good Agricultural Practices',
                            'source_url': 'https://www.iihr.res.in/ & https://uasbangalore.edu.in/',
                            'date_accessed': '2026-11-16',
                            'verified_status': 'verified'}}


def is_verified_class(label: str) -> bool:
    """Check if label is in the verified curated knowledge base."""
    return label in CURATED_KNOWLEDGE_BASE


def get_kb_classes() -> list:
    """Return list of all 38 supported canonical class keys."""
    return list(CURATED_KNOWLEDGE_BASE.keys())


def get_curated_advisory(label: str) -> Dict[str, Any]:
    """
    Retrieve curated agricultural advisory for a given disease label.
    Falls back to safe default guidance if specific class is not in primary store.
    """
    if label in CURATED_KNOWLEDGE_BASE:
        return CURATED_KNOWLEDGE_BASE[label]
    
    # Generic safe agricultural fallback for classes not in detailed store
    crop_name = label.split("___")[0].replace("_", " ") if "___" in label else "Crop"
    disease_name = label.split("___")[1].replace("_", " ") if "___" in label else "Suspected Abnormality"
    
    return {
        "crop": crop_name,
        "disease": disease_name,
        "pathogen": "Pathogen to be confirmed via laboratory test",
        "symptoms": [f"Visual foliar anomalies consistent with {disease_name} on {crop_name}."],
        "causes_and_conditions": ["Environmental stress or unverified pathogen ingress."],
        "spread_and_transmission": ["Potential contact or water-splash spread."],
        "cultural_management": [
            "Isolate symptomatic plants or prune infected foliage with disinfected shears.",
            "Avoid overhead leaf wetting; switch to furrow or drip irrigation.",
            "Improve air drainage and field aeration."
        ],
        "organic_biological_methods": [
            "Consider application of certified broad-spectrum botanical extracts (e.g. cold-pressed neem oil) or bio-control agents."
        ],
        "preventative_measures": [
            "Practice multi-year crop rotation.",
            "Maintain field sanitation and remove weed reservoirs."
        ],
        "expert_consultation_guidance": "Submit a physical sample to your district Krishi Vigyan Kendra (KVK) or agriculture university clinic for microscopic validation. Always consult certified extension personnel before applying chemical solutions.",
        "source_institution": "General Agricultural Extension Standard",
        "source_title": "Field Sanitation and Good Agricultural Practices (GAP)",
        "source_url": "https://icar.org.in/",
        "date_accessed": "2026-03-31",
        "verified_status": "general_safety_fallback"
    }
